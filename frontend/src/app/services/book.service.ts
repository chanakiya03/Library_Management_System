import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book } from '../models/library.model';

@Injectable({
    providedIn: 'root'
})
export class BookService {
    private apiUrl = 'http://localhost:8080/books';

    constructor(private http: HttpClient) { }

    getAllBooks(name?: string): Observable<Book[]> {
        let params = new HttpParams();
        if (name) {
            params = params.set('name', name);
        }
        return this.http.get<Book[]>(this.apiUrl, { params });
    }

    getBooksByCategory(categoryId: number): Observable<Book[]> {
        return this.http.get<Book[]>(`${this.apiUrl}/category/${categoryId}`);
    }

    getBookById(id: number): Observable<Book> {
        return this.http.get<Book>(`${this.apiUrl}/${id}`);
    }

    createBook(book: Book): Observable<Book> {
        return this.http.post<Book>(this.apiUrl, book);
    }

    updateBook(id: number, book: Book): Observable<Book> {
        return this.http.put<Book>(`${this.apiUrl}/${id}`, book);
    }

    deleteBook(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}
