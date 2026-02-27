export interface Category {
    id?: number;
    name: string;
    description?: string;
}

export interface Book {
    id?: number;
    bookName: string;
    author: string;
    isbn: string;
    publishedDate: string | Date;
    category: Category;
}
