import { describe, expect, it } from "vitest";
import { ActionQueue } from "@/engine/core/actionQueue";

describe("ActionQueue", () => {
  it("executes actions in FIFO order", async () => {
    const queue = new ActionQueue();
    const order: number[] = [];
    queue.enqueue({
      id: "a",
      execute: () => {
        order.push(1);
      },
      description: "first",
    });
    queue.enqueue({
      id: "b",
      execute: () => {
        order.push(2);
      },
      description: "second",
    });
    await queue.processAll();
    expect(order).toEqual([1, 2]);
  });

  it("supports nested sub-queues", async () => {
    const queue = new ActionQueue();
    const order: number[] = [];
    queue.enqueue({
      id: "parent",
      execute: () => {
        order.push(1);
      },
      description: "parent",
      children: [
        {
          id: "child1",
          execute: () => {
            order.push(2);
          },
          description: "child1",
        },
        {
          id: "child2",
          execute: () => {
            order.push(3);
          },
          description: "child2",
        },
      ],
    });
    queue.enqueue({
      id: "after",
      execute: () => {
        order.push(4);
      },
      description: "after",
    });
    await queue.processAll();
    expect(order).toEqual([1, 2, 3, 4]);
  });

  it("pauses on blocker actions", async () => {
    const queue = new ActionQueue();
    const order: number[] = [];
    queue.enqueue({
      id: "a",
      execute: () => {
        order.push(1);
      },
      description: "first",
    });
    queue.enqueue({
      id: "b",
      execute: () => {
        order.push(2);
      },
      description: "blocker",
      blocker: true,
    });
    queue.enqueue({
      id: "c",
      execute: () => {
        order.push(3);
      },
      description: "third",
    });

    await queue.doNextAction();
    expect(order).toEqual([1]);

    await queue.doNextAction(); // hits blocker
    expect(order).toEqual([1, 2]);
    expect(queue.isBlocked()).toBe(true);

    queue.unblock();
    await queue.doNextAction();
    expect(order).toEqual([1, 2, 3]);
  });

  it("reports empty when drained", async () => {
    const queue = new ActionQueue();
    queue.enqueue({
      id: "a",
      execute: () => {},
      description: "only",
    });
    await queue.processAll();
    expect(queue.isEmpty()).toBe(true);
  });
});
