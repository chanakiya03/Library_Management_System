package com.library.controller;

import com.library.model.Book;
import com.library.repository.BookRepository;
import com.library.repository.CategoryRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/books")
@CrossOrigin(origins = "*")
public class BookController {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @GetMapping
    public List<Book> getAllBooks(@RequestParam(required = false) String name) {
        if (name != null && !name.isEmpty()) {
            return bookRepository.findByBookNameContainingIgnoreCase(name);
        }
        return bookRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Book> getBookById(@PathVariable Long id) {
        return bookRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/category/{categoryId}")
    public List<Book> getBooksByCategory(@PathVariable Long categoryId) {
        return bookRepository.findByCategoryId(categoryId);
    }

    @PostMapping
    public ResponseEntity<?> createBook(@Valid @RequestBody Book book) {
        if (bookRepository.existsByIsbn(book.getIsbn())) {
            return ResponseEntity.badRequest().body("ISBN already exists");
        }
        if (book.getCategory() == null || book.getCategory().getId() == null) {
            return ResponseEntity.badRequest().body("Category ID is required");
        }
        return categoryRepository.findById(book.getCategory().getId())
                .map(category -> {
                    book.setCategory(category);
                    return ResponseEntity.ok(bookRepository.save(book));
                }).orElse(ResponseEntity.badRequest().body("Category not found"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateBook(@PathVariable Long id, @Valid @RequestBody Book bookDetails) {
        return bookRepository.findById(id)
                .map(book -> {
                    if (!book.getIsbn().equals(bookDetails.getIsbn()) &&
                            bookRepository.existsByIsbn(bookDetails.getIsbn())) {
                        return ResponseEntity.badRequest().body("ISBN already exists");
                    }
                    book.setBookName(bookDetails.getBookName());
                    book.setAuthor(bookDetails.getAuthor());
                    book.setIsbn(bookDetails.getIsbn());
                    book.setPublishedDate(bookDetails.getPublishedDate());

                    if (bookDetails.getCategory() != null && bookDetails.getCategory().getId() != null) {
                        categoryRepository.findById(bookDetails.getCategory().getId())
                                .ifPresent(book::setCategory);
                    }

                    return ResponseEntity.ok(bookRepository.save(book));
                }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBook(@PathVariable Long id) {
        return bookRepository.findById(id)
                .map(book -> {
                    bookRepository.delete(book);
                    return ResponseEntity.ok().build();
                }).orElse(ResponseEntity.notFound().build());
    }
}
