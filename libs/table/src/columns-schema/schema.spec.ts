import { columnSchema } from './schema';
import { hidden, hiddenAsync } from './rules';
import type { ColumnHandle, ColumnsPath } from './types';

interface Row {
  id: string;
  name: string;
  status: string;
}

// The declared column-id union these specs exercise — not `keyof Row` (ADR-0019).
type MockColumnId = 'name' | 'status';

describe('columnSchema', () => {
  it('records a hidden rule for the targeted column', () => {
    const schema = columnSchema<Row, MockColumnId>((path) => {
      hidden(path.status, { when: () => true });
    });

    expect(schema.kind).toBe('column-schema');
    expect(schema.rules).toHaveLength(1);
    expect(schema.rules[0]).toMatchObject({
      kind: 'metadata',
      columnId: 'status',
    });
  });

  it('records multiple rules across different columns in call order', () => {
    const schema = columnSchema<Row, MockColumnId>((path) => {
      hidden(path.status, { when: () => false });
      hidden(path.name, { when: () => true });
    });

    expect(schema.rules.map((rule) => rule.columnId)).toEqual(['status', 'name']);
  });

  it('records a hiddenAsync rule', () => {
    const schema = columnSchema<Row, MockColumnId>((path) => {
      hiddenAsync(path.status, {
        params: () => 'role',
        factory: () =>
          ({
            value: () => undefined,
            status: () => 'idle',
            error: () => undefined,
          }) as never,
        onSuccess: () => false,
        onError: () => true,
      });
    });

    expect(schema.rules[0]).toMatchObject({
      kind: 'metadata-async',
      columnId: 'status',
    });
  });

  it('record() rejects a ColumnHandle stashed and reused after the schema fn returns', () => {
    let stashedPath: ColumnsPath<Row, MockColumnId> | undefined;
    columnSchema<Row, MockColumnId>((path) => {
      stashedPath = path;
    });

    expect(stashedPath).toBeDefined();
    expect(() => {
      hidden((stashedPath as ColumnsPath<Row, MockColumnId>).status, {
        when: () => false,
      });
    }).toThrow(/outside its schema function/);
  });

  it('produces a fresh, independent recorder session per call', () => {
    let firstHandle: ColumnHandle<Row> | undefined;
    columnSchema<Row, MockColumnId>((path) => {
      firstHandle = path.name;
    });

    const second = columnSchema<Row, MockColumnId>((path) => {
      hidden(path.status, { when: () => false });
    });

    expect(() => hidden(firstHandle as ColumnHandle<Row>, { when: () => false })).toThrow();
    expect(second.rules).toHaveLength(1);
  });
});
