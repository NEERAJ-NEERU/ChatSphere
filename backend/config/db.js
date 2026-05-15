const sqlite3 = require('sqlite3').verbose()
const path = require('path')
const fs = require('fs')

const configuredPath = process.env.DB_FILE || './database/chat.db'
const databasePath = path.resolve(__dirname, '..', configuredPath)
const databaseDir = path.dirname(databasePath)

if (!fs.existsSync(databaseDir)) {
  fs.mkdirSync(databaseDir, { recursive: true })
}

const db = new sqlite3.Database(databasePath)

const run = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        reject(err)
      } else {
        resolve(this)
      }
    })
  })

const get = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err)
      } else {
        resolve(row)
      }
    })
  })

const all = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err)
      } else {
        resolve(rows)
      }
    })
  })

const initDb = async () => {
  return new Promise((resolve, reject) => {
    db.serialize(async () => {
      try {
        await run(`PRAGMA foreign_keys = ON`)

        await run(`
          CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            avatarUrl TEXT DEFAULT '',
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP
          )
        `)

        const userColumns = await all(`PRAGMA table_info(users)`)
        if (!userColumns.some(column => column.name === 'avatarUrl')) {
          await run(`ALTER TABLE users ADD COLUMN avatarUrl TEXT DEFAULT ''`)
        }

        await run(`
          CREATE TABLE IF NOT EXISTS rooms (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP
          )
        `)

        await run(`
          CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            userId INTEGER NOT NULL,
            roomId INTEGER NOT NULL,
            content TEXT NOT NULL,
            createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (roomId) REFERENCES rooms(id) ON DELETE CASCADE
          )
        `)

        const defaultRooms = ['General', 'Developers', 'React Help', 'Friends']
        for (const room of defaultRooms) {
          await run(
            `INSERT OR IGNORE INTO rooms (name) VALUES (?)`,
            [room],
          )
        }

        resolve()
      } catch (error) {
        reject(error)
      }
    })
  })
}

module.exports = {
  db,
  run,
  get,
  all,
  initDb,
}
