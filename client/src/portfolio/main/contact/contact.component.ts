import { Component, DestroyRef, OnInit, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PortfolioData } from '../../data/portfolio.models';
import { PortfolioService } from '../../data/portfolio.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
})
export class ContactComponent implements OnInit {
  @Input() portfolio!: PortfolioData;

  private readonly portfolioService = inject(PortfolioService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly budgetOptions = ['Under $1,000', '$1,000 to $3,000', '$3,000 to $8,000', '$8,000+', 'Monthly retainer', 'Not sure yet'];
  readonly timelineOptions = ['As soon as possible', 'Within a month', '1 to 3 months', 'Flexible'];

  submitMessage = '';
  submitState: 'idle' | 'sending' | 'success' | 'error' = 'idle';

  readonly contactForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['New project inquiry'],
    budget: [''],
    timeline: [''],
    message: ['', [Validators.required, Validators.minLength(20)]],
  });

  ngOnInit(): void {}

  /** External booking page when configured, otherwise the on-page form. */
  get bookingHref(): string {
    return this.portfolio?.freelance.bookingUrl || '#contact';
  }

  submitContactForm(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.submitState = 'sending';
    this.submitMessage = '';

    this.portfolioService
      .sendContactMessage(this.contactForm.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.submitState = 'success';
          this.submitMessage = response.message || "Thanks! I'll get back to you within one business day.";
          this.contactForm.reset({
            name: '',
            email: '',
            subject: 'New project inquiry',
            budget: '',
            timeline: '',
            message: '',
          });
        },
        error: (error: HttpErrorResponse) => {
          this.submitState = 'error';
          this.submitMessage =
            error.error?.message ||
            `Sorry, the form didn't go through. Please email me directly at ${this.portfolio.personal.email}.`;
        },
      });
  }

  isInvalid(controlName: 'name' | 'email' | 'message'): boolean {
    const control = this.contactForm.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }
}

