export interface ActionNode {
  id: string;
  execute: () => Promise<void> | void;
  children?: ActionNode[];
  blocker?: boolean;
  description: string;
}

export class ActionQueue {
  private queue: ActionNode[] = [];
  private blocked = false;

  enqueue(node: ActionNode): void {
    this.queue.push(node);
  }

  /** Execute the next action. Returns true if an action was executed. */
  async doNextAction(): Promise<boolean> {
    if (this.blocked || this.queue.length === 0) return false;

    const node = this.queue.shift()!;

    // Insert children right at the front (they execute before remaining siblings)
    if (node.children && node.children.length > 0) {
      this.queue.unshift(...node.children);
    }

    await node.execute();

    if (node.blocker) {
      this.blocked = true;
    }

    return true;
  }

  /** Process all actions until empty or blocked. */
  async processAll(): Promise<void> {
    while (!this.blocked && this.queue.length > 0) {
      await this.doNextAction();
    }
  }

  isBlocked(): boolean {
    return this.blocked;
  }

  unblock(): void {
    this.blocked = false;
  }

  isEmpty(): boolean {
    return this.queue.length === 0;
  }

  clear(): void {
    this.queue = [];
    this.blocked = false;
  }
}
