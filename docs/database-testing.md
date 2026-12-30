---
sidebar_position: 6
---

# Database Testing

Ellithium connects your tests to SQL and NoSQL databases. Every query runs live against the database.

## Supported Database Types

| SQL Databases | NoSQL Databases |
|--------------|-----------------|
| MySQL        | MongoDB         |
| SQL Server   | Couchbase       |
| PostgreSQL   | Redis           |
| Oracle       |                 |
| IBM DB2      |                 |
| SQLite       |                 |

## Database Libraries

You need this section only if your tests connect to a database. Without one, there is nothing to add.

SQLite comes with Ellithium. If your tests use one of the databases below, add the library of that database to your own `pom.xml`:

| Database | Library |
| --- | --- |
| MySQL | `com.mysql:mysql-connector-j` |
| PostgreSQL | `org.postgresql:postgresql` |
| SQL Server | `com.microsoft.sqlserver:mssql-jdbc` |
| Oracle | `com.oracle.database.jdbc:ojdbc8` |
| IBM DB2 | `com.ibm.db2.jcc:db2jcc` |
| MongoDB | `org.mongodb:mongo-java-driver` |
| Redis | `redis.clients:jedis` |
| Couchbase | `com.couchbase.client:java-client` |

If you forget it, the error message shows the exact dependency with a tested version. Copy it from there.

MongoDB, Redis and Couchbase code does not compile before the library is added, because their types appear in the methods.

## SQL Database Testing

All classes are in the package `Ellithium.core.DB`.

### Connecting to SQL Databases

```java
// Connect to MySQL database
SQLDatabaseProvider mysql = new SQLDatabaseProvider(
    SQLDBType.MY_SQL,
    System.getenv("DB_USER"),
    System.getenv("DB_PASSWORD"),
    "localhost",
    "3306",
    "test_db"
);

// Connect to SQL Server
SQLDatabaseProvider sqlServer = new SQLDatabaseProvider(
    SQLDBType.SQL_SERVER,
    System.getenv("DB_USER"),
    System.getenv("DB_PASSWORD"),
    "localhost",
    "1433",
    "test_db"
);

// Connect to Oracle with SID
SQLDatabaseProvider oracleSid = new SQLDatabaseProvider(
    SQLDBType.ORACLE_SID,
    System.getenv("DB_USER"),
    System.getenv("DB_PASSWORD"),
    "localhost",
    "1521",
    "ORCL"
);

// Connect to Oracle with Service Name
SQLDatabaseProvider oracleService = new SQLDatabaseProvider(
    SQLDBType.ORACLE_SERVICE_NAME,
    System.getenv("DB_USER"),
    System.getenv("DB_PASSWORD"),
    "localhost",
    "1521",
    "service_name"
);

// Connect to SQLite (file-based)
SQLDatabaseProvider sqlite = new SQLDatabaseProvider(
    SQLDBType.SQLITE,
    "/path/to/sqlite.db"
);
```

Every value is text, the port as well. SQLite creates the file if it does not exist, but not its folder.

### Reading Data

```java
// Every row that matches
CachedRowSet users = mysql.executeQuery("SELECT username, email FROM users WHERE status = 'active'");
while (users.next()) {
    String username = users.getString("username");
    String email = users.getString("email");
}

// Number of rows in a table
int userCount = mysql.getRowCount("users");

// Structure of a table
List<String> columns = mysql.getColumnNames("users");
Map<String, String> types = mysql.getColumnDataTypes("users");
List<String> keys = mysql.getPrimaryKeys("users");
```

`executeQuery` declares `SQLException`, so add `throws SQLException` to your test method.

### Changing Data

```java
// true if at least one row changed
boolean changed = mysql.executeUpdate("UPDATE users SET status = 'inactive' WHERE last_login < '2026-01-01'");

// Many rows with one statement, returns the number of rows
int inserted = mysql.executeBatchInsert(
    "INSERT INTO users (name, email) VALUES (?, ?)",
    List.of(
        List.of("Test User", "test.user@example.com"),
        List.of("Second User", "second.user@example.com")));
```

`executeUpdate` returns `false` for statements that change no rows, such as `CREATE TABLE`. A failed statement throws `SQLRuntimeException`.

### Values from Outside

Do not build SQL text from values that come from outside. Use a prepared statement inside a transaction:

```java
String status = mysql.executeInTransaction(connection -> {
    try (PreparedStatement query = connection.prepareStatement("SELECT status FROM orders WHERE id = ?")) {
        query.setInt(1, 42);
        try (ResultSet row = query.executeQuery()) {
            return row.next() ? row.getString("status") : null;
        }
    }
});
```

### Transactions

`executeInTransaction` saves the changes at the end, and takes them back if something fails. You can also control it yourself:

```java
mysql.beginTransaction();
try {
    mysql.executeUpdate("UPDATE accounts SET balance = balance - 100 WHERE id = 1");
    mysql.executeUpdate("UPDATE accounts SET balance = balance + 100 WHERE id = 2");
    mysql.commitTransaction();
} catch (Exception e) {
    mysql.rollbackTransaction();
    throw e;
}
```

### Closing

```java
mysql.closeConnection();
```

Call it in `@AfterClass(alwaysRun = true)`.

## NoSQL Database Testing

### MongoDB

```java
MongoDatabaseProvider mongo = new MongoDatabaseProvider("mongodb://localhost:27017", "test_db");

// Insert a document
Document user = new Document("_id", "user123")
    .append("name", "Test User")
    .append("email", "test.user@example.com");
mongo.insertDocument("users", user);

// Read it by its id
Optional<Document> saved = mongo.getDocument("users", "user123");

// Change it
mongo.updateDocument("users", "user123", new Document("$set", new Document("status", "active")));

// Delete it
mongo.deleteDocument("users", "user123");

// Unique index on a field
mongo.createIndex("users", "email", true);

// The MongoDB collection, for everything else
long total = mongo.getCollection("users").countDocuments();

mongo.closeConnection();
```

### Couchbase

```java
CouchbaseDatabaseProvider couchbase = new CouchbaseDatabaseProvider(
    "couchbase://localhost",
    System.getenv("DB_USER"),
    System.getenv("DB_PASSWORD"),
    "default"   // bucket
);

// Insert a document, or replace the one with the same id
couchbase.upsert("user::1234", com.couchbase.client.java.json.JsonObject.create()
    .put("type", "user")
    .put("name", "Test User"));

// Read it
boolean found = couchbase.get("user::1234").isPresent();

// Query
Object users = couchbase.executeQuery("SELECT * FROM `default` WHERE type = 'user'");

couchbase.delete("user::1234");
couchbase.closeConnection();
```

### Redis

```java
RedisDatabaseProvider redis = new RedisDatabaseProvider("localhost", 6379);

// Text, with and without an end time in seconds
redis.set("user:1234:name", "Test User");
redis.setWithExpiry("user:1234:session", "abc", 3600);
String name = redis.get("user:1234:name");

// Hash
redis.hset("user:1234", Map.of("name", "Test User", "status", "active"));
Map<String, String> fields = redis.hgetAll("user:1234");

// List and set
redis.lpush("recent_users", "user:1234");
List<String> recent = redis.lrange("recent_users", 0, -1);
redis.sadd("roles", "admin", "editor");
Set<String> roles = redis.smembers("roles");

// Key
boolean exists = redis.exists("user:1234:name");
redis.delete("user:1234:name");

redis.closeConnection();
```

### For All Three

```java
boolean healthy = mongo.isHealthy();
```

`isHealthy()` checks the connection. `exists(key)` and `delete(key)` work the same way for all three. For MongoDB, give the provider a default collection as the third value of the constructor first.

## Results Are Not Cached

Earlier versions kept query results in memory. This was removed, because a test must see the current data. The methods `clearCache`, `clearAllCaches`, `addToCache` and `getFromCache` still exist, so old code compiles, but they do nothing.
