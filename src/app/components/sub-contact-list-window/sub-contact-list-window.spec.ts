import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubContactListWindow } from './sub-contact-list-window';

describe('SubContactListWindow', () => {
  let component: SubContactListWindow;
  let fixture: ComponentFixture<SubContactListWindow>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubContactListWindow]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubContactListWindow);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
