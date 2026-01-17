import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadnewcasePage } from './uploadnewcase.page';

describe('UploadnewcasePage', () => {
  let component: UploadnewcasePage;
  let fixture: ComponentFixture<UploadnewcasePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(UploadnewcasePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
