import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Azkar } from './azkar';

describe('Azkar', () => {
  let component: Azkar;
  let fixture: ComponentFixture<Azkar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Azkar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Azkar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
