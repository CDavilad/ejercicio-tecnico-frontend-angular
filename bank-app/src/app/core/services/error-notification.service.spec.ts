import { TestBed } from '@angular/core/testing';
import { ErrorNotificationService } from './error-notification.service';

describe('ErrorNotificationService', () => {
  let service: ErrorNotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [ErrorNotificationService] });
    service = TestBed.inject(ErrorNotificationService);
    jest.useFakeTimers();
  });

  afterEach(() => jest.useRealTimers());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('notify() should set the error signal', () => {
    service.notify('Test error');
    expect(service.error()?.message).toBe('Test error');
  });

  it('notify() should auto-clear after 5 seconds', () => {
    service.notify('Test error');
    expect(service.error()).not.toBeNull();
    jest.advanceTimersByTime(5000);
    expect(service.error()).toBeNull();
  });

  it('clear() should set error to null', () => {
    service.notify('Test error');
    service.clear();
    expect(service.error()).toBeNull();
  });

  it('each notification should have a unique id', () => {
    service.notify('First');
    const firstId = service.error()?.id;
    service.notify('Second');
    const secondId = service.error()?.id;
    expect(firstId).not.toBe(secondId);
  });
});
