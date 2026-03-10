document.addEventListener('DOMContentLoaded', () => {
    const books = JSON.parse(localStorage.getItem('books')) || [];
    const pageSize = 10;
    let currentPage = 1;
    let filteredBooks = books;

    function saveBooks() {
        localStorage.setItem('books', JSON.stringify(books));
    }

    function renderBooks() {
        const bookList = document.getElementById('book-list');
        if (!bookList) return;

        bookList.innerHTML = '';
        const start = (currentPage - 1) * pageSize;
        const end = start + pageSize;
        const pageBooks = filteredBooks.slice(start, end);

        pageBooks.forEach((book, index) => {
            const globalIndex = books.indexOf(book);
            const div = document.createElement('div');
            div.classList.add('book-item');
            div.innerHTML = `
                <h3>${book.title}</h3>
                <p>作者: ${book.author}</p>
                <p>年份: ${book.year}</p>
                <p>${book.description}</p>
                <button onclick="editBook(${globalIndex})">编辑</button>
                <button onclick="deleteBook(${globalIndex})">删除</button>
            `;
            bookList.appendChild(div);
        });

        const pageInfo = document.getElementById('page-info');
        if (pageInfo) {
            pageInfo.textContent = `第 ${currentPage} 页 / ${Math.ceil(filteredBooks.length / pageSize)} 页`;
        }
    }

    window.editBook = function(index) {
        const book = books[index];
        localStorage.setItem('editBook', JSON.stringify({ index, book }));
        window.location.href = 'add.html';
    };

    window.deleteBook = function(index) {
        if (confirm('确认删除？')) {
            books.splice(index, 1);
            saveBooks();
            filteredBooks = books;
            renderBooks();
        }
    };

    const bookForm = document.getElementById('book-form');
    if (bookForm) {
        const editData = JSON.parse(localStorage.getItem('editBook'));
        if (editData) {
            document.getElementById('book-id').value = editData.index;
            document.getElementById('title').value = editData.book.title;
            document.getElementById('author').value = editData.book.author;
            document.getElementById('year').value = editData.book.year;
            document.getElementById('description').value = editData.book.description;
            localStorage.removeItem('editBook');
        }

        bookForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('book-id').value;
            const book = {
                title: document.getElementById('title').value,
                author: document.getElementById('author').value,
                year: document.getElementById('year').value,
                description: document.getElementById('description').value
            };

            if (id) {
                books[id] = book;
            } else {
                books.push(book);
            }
            saveBooks();
            window.location.href = 'index.html';
        });
    }

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.toLowerCase();
            filteredBooks = books.filter(book => 
                book.title.toLowerCase().includes(query) || book.author.toLowerCase().includes(query)
            );
            currentPage = 1;
            renderBooks();
        });
    }

    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            const [key, dir] = sortSelect.value.split('-');
            filteredBooks.sort((a, b) => {
                if (a[key] < b[key]) return dir === 'asc' ? -1 : 1;
                if (a[key] > b[key]) return dir === 'asc' ? 1 : -1;
                return 0;
            });
            renderBooks();
        });
    }

    const prevPage = document.getElementById('prev-page');
    if (prevPage) {
        prevPage.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderBooks();
            }
        });
    }

    const nextPage = document.getElementById('next-page');
    if (nextPage) {
        nextPage.addEventListener('click', () => {
            if (currentPage < Math.ceil(filteredBooks.length / pageSize)) {
                currentPage++;
                renderBooks();
            }
        });
    }

    const exportBtn = document.getElementById('export-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(books));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", "books.json");
            downloadAnchor.click();
        });
    }

    const importBtn = document.getElementById('import-btn');
    if (importBtn) {
        importBtn.addEventListener('click', () => {
            const file = document.getElementById('import-file').files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const importedBooks = JSON.parse(e.target.result);
                        books.length = 0;
                        books.push(...importedBooks);
                        saveBooks();
                        document.getElementById('import-status').textContent = '导入成功！';
                    } catch (err) {
                        document.getElementById('import-status').textContent = '导入失败：无效的JSON文件。';
                    }
                };
                reader.readAsText(file);
            }
        });
    }

    renderBooks();
});