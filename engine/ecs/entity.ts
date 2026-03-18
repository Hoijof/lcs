import type { EntityType } from "@/engine/types/enums";

export interface Entity {
  guid: number;
  type: EntityType;
  def: string;
  persistent: boolean;
  components: Map<string, unknown>;
  setComponent(name: string, component: unknown): void;
  getComponent<T = unknown>(name: string): T;
  hasComponent(name: string): boolean;
  removeComponent(name: string): void;
}

function createEntity(guid: number, type: EntityType, def: string): Entity {
  const components = new Map<string, unknown>();

  return {
    guid,
    type,
    def,
    persistent: false,
    components,
    setComponent(name: string, component: unknown) {
      components.set(name, component);
    },
    getComponent<T = unknown>(name: string): T {
      return components.get(name) as T;
    },
    hasComponent(name: string): boolean {
      return components.has(name);
    },
    removeComponent(name: string) {
      components.delete(name);
    },
  };
}

export class EntityRegistry {
  private nextGuid = 1;
  private entities = new Map<number, Entity>();
  private persistentSet = new Set<Entity>();

  createEntity(type: EntityType, def: string): Entity {
    const entity = createEntity(this.nextGuid++, type, def);
    this.entities.set(entity.guid, entity);
    return entity;
  }

  persist(entity: Entity): void {
    entity.persistent = true;
    this.persistentSet.add(entity);
  }

  depersist(entity: Entity): void {
    entity.persistent = false;
    this.persistentSet.delete(entity);
  }

  getPersistent(): Entity[] {
    return Array.from(this.persistentSet);
  }

  getByGuid(guid: number): Entity | undefined {
    return this.entities.get(guid);
  }

  getByType(type: EntityType): Entity[] {
    const result: Entity[] = [];
    for (const entity of this.entities.values()) {
      if (entity.type === type) result.push(entity);
    }
    return result;
  }

  getAll(): Entity[] {
    return Array.from(this.entities.values());
  }

  remove(guid: number): void {
    const entity = this.entities.get(guid);
    if (entity) {
      this.persistentSet.delete(entity);
      this.entities.delete(guid);
    }
  }

  /** Restores the GUID counter (for save/load). */
  setNextGuid(guid: number): void {
    this.nextGuid = guid;
  }

  getNextGuid(): number {
    return this.nextGuid;
  }
}
