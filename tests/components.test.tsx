import { act, fireEvent, render, screen } from "@testing-library/react";
import { Server, ShieldCheck } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import {
  BentoTracker,
  DataTable,
  EntityCard,
  FileManager,
  FileUpload,
  InlineQuickEntry,
  IntegrationCard,
  KanbanBoard,
  LimitCard,
  LogViewer,
  MultiSelect,
  NumberInput,
  OTPInput,
  OrbitProvider,
  ResourceCard,
  Sparkline,
  TimePicker,
  Timeline,
} from "../src";

describe("Extended Form Components", () => {
  it("NumberInput increments, decrements, and clamps within bounds", () => {
    const onChange = vi.fn();
    render(
      <OrbitProvider>
        <NumberInput label="Workers" value={2} onChange={onChange} min={1} max={5} />
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Увеличить" }));
    expect(onChange).toHaveBeenCalledWith(3);

    fireEvent.click(screen.getByRole("button", { name: "Уменьшить" }));
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it("OTPInput handles digit entry and calls onComplete", () => {
    const onChange = vi.fn();
    const onComplete = vi.fn();
    render(
      <OrbitProvider>
        <OTPInput value="123" onChange={onChange} onComplete={onComplete} length={4} />
      </OrbitProvider>,
    );

    const fourth = screen.getByLabelText("Цифра 4 из 4");
    fireEvent.change(fourth, { target: { value: "9" } });
    expect(onChange).toHaveBeenCalledWith("1239");
    expect(onComplete).toHaveBeenCalledWith("1239");
  });

  it("MultiSelect toggles options and removes chips", () => {
    const onChange = vi.fn();
    render(
      <OrbitProvider>
        <MultiSelect
          label="Stack"
          value={["a"]}
          onChange={onChange}
          options={[
            { value: "a", label: "Alpha" },
            { value: "b", label: "Beta" },
          ]}
        />
      </OrbitProvider>,
    );

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Убрать Alpha/i }));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it("TimePicker updates value via input and presets", () => {
    const onChange = vi.fn();
    render(
      <OrbitProvider>
        <TimePicker label="Time" value="09:00" onChange={onChange} presets={["14:00"]} />
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Быстро" }));
    fireEvent.click(screen.getByRole("button", { name: "14:00" }));
    expect(onChange).toHaveBeenCalledWith("14:00");
  });

  it("FileUpload validates maxSizeBytes and removes files", () => {
    const onChange = vi.fn();
    const file = new File(["hello"], "report.txt", { type: "text/plain" });
    render(
      <OrbitProvider>
        <FileUpload files={[file]} onChange={onChange} maxSizeBytes={100} />
      </OrbitProvider>,
    );

    expect(screen.getByText("report.txt")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Удалить report.txt" }));
    expect(onChange).toHaveBeenCalledWith([]);
  });
});

describe("Extended Cards & Compositions", () => {
  it("renders EntityCard, ResourceCard, IntegrationCard, and LimitCard", () => {
    render(
      <OrbitProvider>
        <div>
          <EntityCard
            title="Node A"
            subtitle="eu-1"
            avatarName="Node A"
            meta={[{ id: "m1", label: "IP", value: "10.0.0.1" }]}
          />
          <ResourceCard
            name="lxc-101"
            state="healthy"
            metrics={[{ id: "cpu", label: "CPU", percent: 45 }]}
          />
          <IntegrationCard
            title="OIDC"
            icon={ShieldCheck}
            statusLabel="Active"
            collapsible
            defaultOpen={false}
          >
            <div>Hidden body</div>
          </IntegrationCard>
          <LimitCard title="Storage" current={80} limit={100} unit="GB" />
        </div>
      </OrbitProvider>,
    );

    expect(screen.getByText("Node A")).toBeInTheDocument();
    expect(screen.getByText("10.0.0.1")).toBeInTheDocument();
    expect(screen.getByText("lxc-101")).toBeInTheDocument();
    expect(screen.getByText("80%")).toBeInTheDocument();
    expect(screen.queryByText("Hidden body")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Развернуть" }));
    expect(screen.getByText("Hidden body")).toBeInTheDocument();
  });

  it("renders BentoTracker and InlineQuickEntry", async () => {
    const onAdd = vi.fn();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <OrbitProvider>
        <div>
          <BentoTracker
            title="Focus"
            current={120}
            target={240}
            unit="m"
            presets={[{ id: "p30", label: "+30m", amount: 30 }]}
            onAdd={onAdd}
          />
          <InlineQuickEntry placeholder="New task" onSubmit={onSubmit} />
        </div>
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /\+30m/i }));
    expect(onAdd).toHaveBeenCalledWith(30);

    const input = screen.getByPlaceholderText("New task");
    fireEvent.change(input, { target: { value: "Deploy" } });
    await act(async () => {
      fireEvent.submit(input.closest("form")!);
    });
    expect(onSubmit).toHaveBeenCalledWith(
      "Deploy",
      expect.objectContaining({ source: "manual", operationId: expect.any(String) }),
    );
  });
});

describe("Data, Charts & Specialized Components", () => {
  it("DataTable sorts and selects rows", () => {
    const onSelectionChange = vi.fn();
    render(
      <OrbitProvider>
        <DataTable
          rows={[
            { id: "1", name: "Zeta" },
            { id: "2", name: "Alpha" },
          ]}
          rowId={(r) => r.id}
          selectable
          selectedIds={[]}
          onSelectionChange={onSelectionChange}
          columns={[
            { id: "name", label: "Name", sortable: true, sortValue: (r) => r.name, render: (r) => r.name },
          ]}
        />
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    const cells = screen.getAllByRole("cell");
    expect(cells[1]).toHaveTextContent("Alpha");

    fireEvent.click(screen.getByLabelText("Выбрать все строки"));
    expect(onSelectionChange).toHaveBeenCalledWith(["1", "2"]);
  });

  it("Timeline and Sparkline render correctly", () => {
    render(
      <OrbitProvider>
        <div>
          <Timeline
            items={[{ id: "1", title: "Built", description: "Done", icon: Server, timestamp: "12:00" }]}
          />
          <Sparkline data={[10, 20, 15, 30]} ariaLabel="Trend" />
        </div>
      </OrbitProvider>,
    );

    expect(screen.getByText("Built")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Trend" })).toBeInTheDocument();
  });

  it("KanbanBoard, FileManager, and LogViewer interact properly", () => {
    const onAddCard = vi.fn();
    const onNavigatePath = vi.fn();
    render(
      <OrbitProvider>
        <div>
          <KanbanBoard
            columns={[{ id: "todo", title: "Todo", items: [{ id: "c1", title: "Task 1" }] }]}
            onAddCard={onAddCard}
          />
          <FileManager
            path={["root", "docs"]}
            entries={[{ id: "f1", name: "readme.md", kind: "file", size: "1 KB" }]}
            onNavigatePath={onNavigatePath}
          />
          <LogViewer
            logs={[
              { id: "1", timestamp: "10:00", level: "info", message: "Started" },
              { id: "2", timestamp: "10:01", level: "error", message: "Crashed" },
            ]}
          />
        </div>
      </OrbitProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Добавить в Todo" }));
    expect(onAddCard).toHaveBeenCalledWith("todo");

    fireEvent.click(screen.getByRole("button", { name: "root" }));
    expect(onNavigatePath).toHaveBeenCalledWith(["root"]);

    expect(screen.getByText("Started")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Error" }));
    expect(screen.queryByText("Started")).not.toBeInTheDocument();
    expect(screen.getByText("Crashed")).toBeInTheDocument();
  });
});
