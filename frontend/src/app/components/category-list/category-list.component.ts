import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Category } from '../../models/library.model';
import { CategoryService } from '../../services/category.service';

@Component({
    selector: 'app-category-list',
    standalone: true,
    imports: [
        CommonModule, FormsModule, ReactiveFormsModule,
        TableModule, ButtonModule, DialogModule,
        InputTextModule, InputTextareaModule, ToastModule, ConfirmDialogModule
    ],
    providers: [MessageService, ConfirmationService],
    templateUrl: './category-list.component.html',
    styles: [`
    :host ::ng-deep .p-dialog .product-image {
        width: 150px;
        margin: 0 auto 2rem auto;
        display: block;
    }
  `]
})
export class CategoryListComponent implements OnInit {
    categories: Category[] = [];
    categoryDialog: boolean = false;
    categoryForm: FormGroup;
    submitted: boolean = false;
    editing: boolean = false;
    selectedCategoryId?: number;

    constructor(
        private categoryService: CategoryService,
        private fb: FormBuilder,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) {
        this.categoryForm = this.fb.group({
            name: ['', [Validators.required]],
            description: ['']
        });
    }

    ngOnInit(): void {
        this.loadCategories();
    }

    loadCategories(): void {
        this.categoryService.getAllCategories().subscribe(data => this.categories = data);
    }

    openNew(): void {
        this.categoryForm.reset();
        this.submitted = false;
        this.editing = false;
        this.categoryDialog = true;
    }

    editCategory(category: Category): void {
        this.editing = true;
        this.selectedCategoryId = category.id;
        this.categoryForm.patchValue(category);
        this.categoryDialog = true;
    }

    deleteCategory(category: Category): void {
        this.confirmationService.confirm({
            message: 'Are you sure you want to delete ' + category.name + '?',
            header: 'Confirm',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                if (category.id) {
                    this.categoryService.deleteCategory(category.id).subscribe(() => {
                        this.categories = this.categories.filter(val => val.id !== category.id);
                        this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'Category Deleted', life: 3000 });
                    });
                }
            }
        });
    }

    hideDialog(): void {
        this.categoryDialog = false;
        this.submitted = false;
    }

    saveCategory(): void {
        this.submitted = true;

        if (this.categoryForm.valid) {
            const category: Category = this.categoryForm.value;

            if (this.editing && this.selectedCategoryId) {
                this.categoryService.updateCategory(this.selectedCategoryId, category).subscribe({
                    next: (res) => {
                        this.loadCategories();
                        this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'Category Updated', life: 3000 });
                        this.categoryDialog = false;
                    },
                    error: (err) => this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error || 'Failed to update', life: 3000 })
                });
            } else {
                this.categoryService.createCategory(category).subscribe({
                    next: (res) => {
                        this.loadCategories();
                        this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'Category Created', life: 3000 });
                        this.categoryDialog = false;
                    },
                    error: (err) => this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error || 'Failed to create', life: 3000 })
                });
            }
        }
    }
}
