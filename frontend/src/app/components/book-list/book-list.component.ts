import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Book, Category } from '../../models/library.model';
import { BookService } from '../../services/book.service';
import { CategoryService } from '../../services/category.service';

@Component({
    selector: 'app-book-list',
    standalone: true,
    imports: [
        CommonModule, FormsModule, ReactiveFormsModule,
        TableModule, ButtonModule, DialogModule,
        InputTextModule, DropdownModule, CalendarModule,
        ToastModule, ConfirmDialogModule
    ],
    providers: [MessageService, ConfirmationService],
    templateUrl: './book-list.component.html'
})
export class BookListComponent implements OnInit {
    books: Book[] = [];
    categories: Category[] = [];
    bookDialog: boolean = false;
    bookForm: FormGroup;
    submitted: boolean = false;
    editing: boolean = false;
    selectedBookId?: number;

    selectedCategory: Category | null = null;
    searchTerm: string = '';

    constructor(
        private bookService: BookService,
        private categoryService: CategoryService,
        private fb: FormBuilder,
        private messageService: MessageService,
        private confirmationService: ConfirmationService
    ) {
        this.bookForm = this.fb.group({
            bookName: ['', [Validators.required]],
            author: ['', [Validators.required]],
            isbn: ['', [Validators.required]],
            publishedDate: [null, [Validators.required]],
            category: [null, [Validators.required]]
        });
    }

    ngOnInit(): void {
        this.loadBooks();
        this.loadCategories();
    }

    loadBooks(): void {
        if (this.selectedCategory && this.selectedCategory.id) {
            this.bookService.getBooksByCategory(this.selectedCategory.id).subscribe(data => this.books = data);
        } else {
            this.bookService.getAllBooks(this.searchTerm).subscribe(data => this.books = data);
        }
    }

    loadCategories(): void {
        this.categoryService.getAllCategories().subscribe(data => this.categories = data);
    }

    onCategoryFilterChange(): void {
        this.loadBooks();
    }

    onSearch(): void {
        this.loadBooks();
    }

    openNew(): void {
        this.bookForm.reset();
        this.submitted = false;
        this.editing = false;
        this.bookDialog = true;
    }

    editBook(book: Book): void {
        this.editing = true;
        this.selectedBookId = book.id;

        // Format date for calendar component
        const bookToEdit = { ...book };
        if (bookToEdit.publishedDate) {
            bookToEdit.publishedDate = new Date(bookToEdit.publishedDate);
        }

        this.bookForm.patchValue(bookToEdit);
        this.bookDialog = true;
    }

    deleteBook(book: Book): void {
        this.confirmationService.confirm({
            message: 'Are you sure you want to delete ' + book.bookName + '?',
            header: 'Confirm',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                if (book.id) {
                    this.bookService.deleteBook(book.id).subscribe(() => {
                        this.books = this.books.filter(val => val.id !== book.id);
                        this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'Book Deleted', life: 3000 });
                    });
                }
            }
        });
    }

    hideDialog(): void {
        this.bookDialog = false;
        this.submitted = false;
    }

    saveBook(): void {
        this.submitted = true;

        if (this.bookForm.valid) {
            const book: Book = this.bookForm.value;

            if (this.editing && this.selectedBookId) {
                this.bookService.updateBook(this.selectedBookId, book).subscribe({
                    next: () => {
                        this.loadBooks();
                        this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'Book Updated', life: 3000 });
                        this.bookDialog = false;
                    },
                    error: (err) => this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error || 'Failed to update', life: 3000 })
                });
            } else {
                this.bookService.createBook(book).subscribe({
                    next: () => {
                        this.loadBooks();
                        this.messageService.add({ severity: 'success', summary: 'Successful', detail: 'Book Created', life: 3000 });
                        this.bookDialog = false;
                    },
                    error: (err) => this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error || 'Failed to create', life: 3000 })
                });
            }
        }
    }
}
