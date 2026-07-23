import { describe, it, expect } from 'vitest';
import {
  assertMaintenanceRequestTransition,
  assertWorkOrderTransition,
} from '../service';

describe('assertMaintenanceRequestTransition', () => {
  it('allows open -> in_progress -> resolved', () => {
    expect(() => assertMaintenanceRequestTransition('open', 'in_progress')).not.toThrow();
    expect(() => assertMaintenanceRequestTransition('in_progress', 'resolved')).not.toThrow();
  });

  it('allows transitioning to the same status (no-op)', () => {
    expect(() => assertMaintenanceRequestTransition('open', 'open')).not.toThrow();
  });

  it('rejects leaving a terminal status', () => {
    expect(() => assertMaintenanceRequestTransition('resolved', 'open')).toThrow(
      /Cannot transition maintenance request/,
    );
    expect(() => assertMaintenanceRequestTransition('cancelled', 'in_progress')).toThrow();
  });

  it('rejects skipping straight from open to resolved', () => {
    expect(() => assertMaintenanceRequestTransition('open', 'resolved')).toThrow();
  });
});

describe('assertWorkOrderTransition', () => {
  it('allows the happy path pending -> scheduled -> in_progress -> completed', () => {
    expect(() => assertWorkOrderTransition('pending', 'scheduled')).not.toThrow();
    expect(() => assertWorkOrderTransition('scheduled', 'in_progress')).not.toThrow();
    expect(() => assertWorkOrderTransition('in_progress', 'completed')).not.toThrow();
  });

  it('allows cancellation from any non-terminal status', () => {
    expect(() => assertWorkOrderTransition('pending', 'cancelled')).not.toThrow();
    expect(() => assertWorkOrderTransition('scheduled', 'cancelled')).not.toThrow();
  });

  it('rejects transitions out of a completed work order', () => {
    expect(() => assertWorkOrderTransition('completed', 'in_progress')).toThrow(
      /Cannot transition work order/,
    );
  });

  it('rejects skipping from pending directly to completed', () => {
    expect(() => assertWorkOrderTransition('pending', 'completed')).toThrow();
  });
});
