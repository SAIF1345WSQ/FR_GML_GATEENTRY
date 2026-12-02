import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WebCameComponent } from './web-came.component';

describe('WebCameComponent', () => {
  let component: WebCameComponent;
  let fixture: ComponentFixture<WebCameComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WebCameComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WebCameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
