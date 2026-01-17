import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SeecompletedPage } from './seecompleted.page';

describe('SeecompletedPage', () => {
  let component: SeecompletedPage;
  let fixture: ComponentFixture<SeecompletedPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SeecompletedPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
