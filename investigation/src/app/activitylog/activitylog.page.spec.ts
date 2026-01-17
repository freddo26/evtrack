import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivitylogPage } from './activitylog.page';

describe('ActivitylogPage', () => {
  let component: ActivitylogPage;
  let fixture: ComponentFixture<ActivitylogPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ActivitylogPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
