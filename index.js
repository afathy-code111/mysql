const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());

let db;

// Create database, tables, and connection pool
async function connectDB() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: 'YOUR_MYSQL_PASSWORD'
    });

    await connection.query('CREATE DATABASE IF NOT EXISTS store_db');
    await connection.end();

    db = mysql.createPool({
        host: 'localhost',
        user: 'root',
        password: 'YOUR_MYSQL_PASSWORD',
        database: 'store_db',
        waitForConnections: true,
        connectionLimit: 10
    });

    await db.query(`
        CREATE TABLE IF NOT EXISTS Suppliers (
            SupplierID INT PRIMARY KEY AUTO_INCREMENT,
            SupplierName VARCHAR(100),
            ContactNumber VARCHAR(20)
        )
    `);

    await db.query(`
        CREATE TABLE IF NOT EXISTS Products (
            ProductID INT PRIMARY KEY AUTO_INCREMENT,
            ProductName VARCHAR(100) NOT NULL,
            Price DECIMAL(10,2),
            StockQuantity INT,
            SupplierID INT,
            FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID)
        )
    `);

    await db.query(`
        CREATE TABLE IF NOT EXISTS Sales (
            SaleID INT PRIMARY KEY AUTO_INCREMENT,
            ProductID INT,
            QuantitySold INT,
            SaleDate DATE,
            FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
        )
    `);
}

// Part 3 - Question 2: Products CRUD

// Create product
app.post('/products', async (req, res) => {
    try {
        const { ProductName, Price, StockQuantity, SupplierID } = req.body;

        const [result] = await db.query(
            `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
             VALUES (?, ?, ?, ?)`,
            [ProductName, Price, StockQuantity, SupplierID]
        );

        res.status(201).json({ message: 'Product added', ProductID: result.insertId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all products
app.get('/products', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM Products');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get product by ID
app.get('/products/:id', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM Products WHERE ProductID = ?',
            [req.params.id]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update product
app.put('/products/:id', async (req, res) => {
    try {
        const { ProductName, Price, StockQuantity, SupplierID } = req.body;

        const [result] = await db.query(
            `UPDATE Products
             SET ProductName = ?, Price = ?, StockQuantity = ?, SupplierID = ?
             WHERE ProductID = ?`,
            [ProductName, Price, StockQuantity, SupplierID, req.params.id]
        );

        res.json({ message: 'Product updated', affectedRows: result.affectedRows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete product
app.delete('/products/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM Products WHERE ProductID = ?',
            [req.params.id]
        );
        res.json({ message: 'Product deleted', affectedRows: result.affectedRows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Part 3 - Question 3: Suppliers CRUD

// Create supplier
app.post('/suppliers', async (req, res) => {
    try {
        const { SupplierName, ContactNumber } = req.body;

        const [result] = await db.query(
            'INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)',
            [SupplierName, ContactNumber]
        );

        res.status(201).json({ message: 'Supplier added', SupplierID: result.insertId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all suppliers
app.get('/suppliers', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM Suppliers');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update supplier
app.put('/suppliers/:id', async (req, res) => {
    try {
        const { SupplierName, ContactNumber } = req.body;

        const [result] = await db.query(
            `UPDATE Suppliers
             SET SupplierName = ?, ContactNumber = ?
             WHERE SupplierID = ?`,
            [SupplierName, ContactNumber, req.params.id]
        );

        res.json({ message: 'Supplier updated', affectedRows: result.affectedRows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete supplier
app.delete('/suppliers/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM Suppliers WHERE SupplierID = ?',
            [req.params.id]
        );
        res.json({ message: 'Supplier deleted', affectedRows: result.affectedRows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Part 3 - Question 4: Sales

// Record a sale
app.post('/sales', async (req, res) => {
    try {
        const { ProductID, QuantitySold, SaleDate } = req.body;

        const [result] = await db.query(
            `INSERT INTO Sales (ProductID, QuantitySold, SaleDate)
             VALUES (?, ?, ?)`,
            [ProductID, QuantitySold, SaleDate]
        );

        res.status(201).json({ message: 'Sale recorded', SaleID: result.insertId });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all sales
app.get('/sales', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM Sales');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get sales for a specific product
app.get('/sales/product/:id', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM Sales WHERE ProductID = ?',
            [req.params.id]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Part 3 - Question 5: Database modifications

// Add Category column
app.post('/add-category', async (req, res) => {
    try {
        await db.query('ALTER TABLE Products ADD COLUMN Category VARCHAR(100)');
        res.json({ message: 'Category column added' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Remove Category column
app.delete('/remove-category', async (req, res) => {
    try {
        await db.query('ALTER TABLE Products DROP COLUMN Category');
        res.json({ message: 'Category column removed' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Change ContactNumber to VARCHAR(15)
app.put('/change-contact-number', async (req, res) => {
    try {
        await db.query('ALTER TABLE Suppliers MODIFY ContactNumber VARCHAR(15)');
        res.json({ message: 'ContactNumber changed to VARCHAR(15)' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Make ProductName NOT NULL
app.put('/product-name-not-null', async (req, res) => {
    try {
        await db.query(
            'ALTER TABLE Products MODIFY ProductName VARCHAR(100) NOT NULL'
        );
        res.json({ message: 'ProductName is now NOT NULL' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Part 3 - Question 6: Insert the required sample data
app.post('/insert-data', async (req, res) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [supplierRows] = await connection.query(
            'SELECT SupplierID FROM Suppliers WHERE SupplierName = ? LIMIT 1',
            ['FreshFoods']
        );

        let supplierID;

        if (supplierRows.length > 0) {
            supplierID = supplierRows[0].SupplierID;
        } else {
            const [supplierResult] = await connection.query(
                'INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)',
                ['FreshFoods', '01001234567']
            );
            supplierID = supplierResult.insertId;
        }

        const [milkRows] = await connection.query(
            'SELECT ProductID FROM Products WHERE ProductName = ? AND SupplierID = ? LIMIT 1',
            ['Milk', supplierID]
        );

        let milkID;

        if (milkRows.length > 0) {
            milkID = milkRows[0].ProductID;
        } else {
            const [milkResult] = await connection.query(
                `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
                 VALUES (?, ?, ?, ?)`,
                ['Milk', 15.00, 50, supplierID]
            );
            milkID = milkResult.insertId;
        }

        const [breadRows] = await connection.query(
            'SELECT ProductID FROM Products WHERE ProductName = ? AND SupplierID = ? LIMIT 1',
            ['Bread', supplierID]
        );

        if (breadRows.length === 0) {
            await connection.query(
                `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
                 VALUES (?, ?, ?, ?)`,
                ['Bread', 10.00, 30, supplierID]
            );
        }

        const [eggRows] = await connection.query(
            'SELECT ProductID FROM Products WHERE ProductName = ? AND SupplierID = ? LIMIT 1',
            ['Eggs', supplierID]
        );

        if (eggRows.length === 0) {
            await connection.query(
                `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
                 VALUES (?, ?, ?, ?)`,
                ['Eggs', 20.00, 40, supplierID]
            );
        }

        const [saleRows] = await connection.query(
            `SELECT SaleID FROM Sales
             WHERE ProductID = ? AND QuantitySold = ? AND SaleDate = ?
             LIMIT 1`,
            [milkID, 2, '2025-05-20']
        );

        if (saleRows.length === 0) {
            await connection.query(
                `INSERT INTO Sales (ProductID, QuantitySold, SaleDate)
                 VALUES (?, ?, ?)`,
                [milkID, 2, '2025-05-20']
            );
        }

        await connection.commit();
        res.json({ message: 'Sample data inserted successfully' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ error: error.message });
    } finally {
        connection.release();
    }
});

// Part 3 - Question 7: Update Bread price
app.put('/update-bread-price', async (req, res) => {
    try {
        const [result] = await db.query(
            'UPDATE Products SET Price = 25.00 WHERE ProductName = ?',
            ['Bread']
        );
        res.json({ message: 'Bread price updated', affectedRows: result.affectedRows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Part 3 - Question 8: Delete Eggs
app.delete('/delete-eggs', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM Products WHERE ProductName = ?',
            ['Eggs']
        );
        res.json({ message: 'Eggs deleted', affectedRows: result.affectedRows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Part 3 - Question 9: Total quantity sold for each product
app.get('/reports/total-sold', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT Products.ProductName,
                   COALESCE(SUM(Sales.QuantitySold), 0) AS TotalSold
            FROM Products
            LEFT JOIN Sales ON Products.ProductID = Sales.ProductID
            GROUP BY Products.ProductID, Products.ProductName
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Part 3 - Question 10: Product with highest stock quantity
app.get('/reports/highest-stock', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT * FROM Products
            ORDER BY StockQuantity DESC
            LIMIT 1
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Part 3 - Question 11: Suppliers whose names start with F
app.get('/reports/suppliers-f', async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%'"
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Part 3 - Question 12: Products that have never been sold
app.get('/reports/never-sold', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT Products.*
            FROM Products
            LEFT JOIN Sales ON Products.ProductID = Sales.ProductID
            WHERE Sales.SaleID IS NULL
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Part 3 - Question 13: Sales with product name
app.get('/reports/sales-details', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT Products.ProductName,
                   Sales.QuantitySold,
                   Sales.SaleDate
            FROM Sales
            JOIN Products ON Sales.ProductID = Products.ProductID
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start server after database and tables are ready
connectDB()
    .then(() => {
        app.listen(3000, () => {
            console.log('Server running on port 3000');
        });
    })
    .catch((error) => {
        console.log('Database connection failed:', error.message);
    });
