---
sidebar_position: 3
title: Database Testing
id: db-testing
---

# Database Testing Examples

The SQLite example runs without any preparation. For the other databases, [add their library](/database-testing#database-libraries) first.

## SQLite

```java
package db;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.core.DB.SQLDBType;
import Ellithium.core.DB.SQLDatabaseProvider;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import javax.sql.rowset.CachedRowSet;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

public class ProductDatabaseTests {
    private SQLDatabaseProvider database;

    @BeforeClass
    public void connect() throws IOException {
        Path folder = Files.createDirectories(Path.of("target", "databases"));
        database = new SQLDatabaseProvider(SQLDBType.SQLITE, folder.resolve("shop.db").toString());
    }

    @AfterClass(alwaysRun = true)
    public void disconnect() {
        if (database != null) database.closeConnection();
    }

    /** The same data before every test. */
    @BeforeMethod
    public void prepareProducts() {
        database.executeUpdate("DROP TABLE IF EXISTS products");
        database.executeUpdate("""
                CREATE TABLE products (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL UNIQUE,
                    price REAL NOT NULL,
                    category TEXT NOT NULL
                )""");
        database.executeBatchInsert(
                "INSERT INTO products (name, price, category) VALUES (?, ?, ?)",
                List.of(
                        List.of("Laptop", 1299.99, "Electronics"),
                        List.of("Phone", 799.99, "Electronics"),
                        List.of("Coffee maker", 59.99, "Kitchen")));
    }

    @Test
    public void electronicsAreSortedByPrice() throws SQLException {
        CachedRowSet rows = database.executeQuery(
                "SELECT name FROM products WHERE category = 'Electronics' ORDER BY price DESC");

        AssertionExecutor.hard.assertTrue(rows.next(), "first product exists");
        AssertionExecutor.hard.assertEquals(rows.getString("name"), "Laptop", "most expensive product");
        AssertionExecutor.hard.assertTrue(rows.next(), "second product exists");
        AssertionExecutor.hard.assertEquals(rows.getString("name"), "Phone", "second product");
        AssertionExecutor.hard.assertFalse(rows.next(), "there is no third product");
    }

    @Test
    public void priceCanBeChanged() throws SQLException {
        boolean changed = database.executeUpdate("UPDATE products SET price = 999.99 WHERE name = 'Laptop'");

        AssertionExecutor.hard.assertTrue(changed, "one row changed");
        AssertionExecutor.hard.assertEquals(priceOf("Laptop"), 999.99, "new price");
    }

    @Test
    public void failedTransactionChangesNothing() throws SQLException {
        database.beginTransaction();
        try {
            database.executeUpdate("UPDATE products SET price = 1 WHERE name = 'Laptop'");
            // fails, because this name already exists
            database.executeUpdate("INSERT INTO products (name, price, category) VALUES ('Phone', 1, 'Electronics')");
            database.commitTransaction();
        } catch (Exception expected) {
            database.rollbackTransaction();
        }

        AssertionExecutor.hard.assertEquals(priceOf("Laptop"), 1299.99, "old price is still there");
        AssertionExecutor.hard.assertEquals(database.getRowCount("products"), 3, "number of products");
    }

    /** A prepared statement keeps values from outside apart from the SQL text. */
    private double priceOf(String product) throws SQLException {
        return database.executeInTransaction(connection -> {
            try (PreparedStatement query = connection.prepareStatement("SELECT price FROM products WHERE name = ?")) {
                query.setString(1, product);
                try (ResultSet row = query.executeQuery()) {
                    row.next();
                    return row.getDouble("price");
                }
            }
        });
    }
}
```

## MongoDB

```java
package db;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.core.DB.MongoDatabaseProvider;
import org.bson.Document;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import java.util.Optional;

public class UserMongoTests {
    private MongoDatabaseProvider mongo;

    @BeforeClass
    public void connect() {
        mongo = new MongoDatabaseProvider(System.getenv("MONGO_URL"), "test_db");
    }

    @AfterClass(alwaysRun = true)
    public void disconnect() {
        if (mongo != null) mongo.closeConnection();
    }

    @Test
    public void changedStatusIsSaved() {
        mongo.deleteDocument("users", "user1");
        mongo.insertDocument("users", new Document("_id", "user1").append("name", "Test User").append("status", "new"));

        mongo.updateDocument("users", "user1", new Document("$set", new Document("status", "active")));

        Optional<Document> saved = mongo.getDocument("users", "user1");
        AssertionExecutor.hard.assertTrue(saved.isPresent(), "user exists");
        AssertionExecutor.hard.assertEquals(saved.get().getString("status"), "active", "status");
    }
}
```

## Couchbase

```java
package db;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.core.DB.CouchbaseDatabaseProvider;
import com.couchbase.client.java.json.JsonObject;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import java.util.Optional;

public class ProductCouchbaseTests {
    private CouchbaseDatabaseProvider couchbase;

    @BeforeClass
    public void connect() {
        couchbase = new CouchbaseDatabaseProvider(
                System.getenv("COUCHBASE_URL"),
                System.getenv("COUCHBASE_USER"),
                System.getenv("COUCHBASE_PASSWORD"),
                "default");
    }

    @AfterClass(alwaysRun = true)
    public void disconnect() {
        if (couchbase != null) couchbase.closeConnection();
    }

    @Test
    public void savedProductCanBeRead() {
        couchbase.upsert("product::1", JsonObject.create().put("name", "Laptop").put("price", 1299));

        Optional<JsonObject> saved = couchbase.get("product::1");

        AssertionExecutor.hard.assertTrue(saved.isPresent(), "product exists");
        AssertionExecutor.hard.assertEquals(saved.get().getString("name"), "Laptop", "name");
    }

    @Test
    public void deletedProductIsGone() {
        couchbase.upsert("product::2", JsonObject.create().put("name", "Phone"));

        couchbase.delete("product::2");

        AssertionExecutor.hard.assertFalse(couchbase.exists("product::2"), "product exists");
    }
}
```

## Redis

```java
package db;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.core.DB.RedisDatabaseProvider;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import java.util.List;
import java.util.Map;

public class SessionRedisTests {
    private RedisDatabaseProvider redis;

    @BeforeClass
    public void connect() {
        redis = new RedisDatabaseProvider("localhost", 6379);
    }

    @AfterClass(alwaysRun = true)
    public void disconnect() {
        if (redis != null) redis.closeConnection();
    }

    @Test
    public void userDataIsSaved() {
        redis.hset("user:1", Map.of("name", "Test User", "status", "active"));

        AssertionExecutor.hard.assertEquals(redis.hgetAll("user:1").get("status"), "active", "status");
    }

    @Test
    public void newestEntryIsFirst() {
        redis.delete("recent");
        redis.lpush("recent", "first");
        redis.lpush("recent", "second");

        AssertionExecutor.hard.assertListEquals(redis.lrange("recent", 0, -1), List.of("second", "first"));
    }
}
```

## What the Examples Show

1. **The same data before every test.** A test does not depend on what another test changed.
2. **The connection is always closed**, also after a failed test.
3. **Values from outside go into a prepared statement**, never into the SQL text.
4. **Addresses and passwords come from environment variables.**
