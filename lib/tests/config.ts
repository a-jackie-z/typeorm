import { createConfig } from '@a_jackie_z/config'
import { mysqlSchema, postgresSchema, sqliteSchema } from '../typeorm.ts'

function test(name: string, fn: () => void) {
  try {
    fn()
    console.log(`✓ ${name}`)
  } catch (error) {
    console.error(`✗ ${name}`)
    console.error(error)
    process.exit(1)
  }
}

function assertEqual(actual: any, expected: any, message?: string) {
  const actualStr = JSON.stringify(actual, null, 2)
  const expectedStr = JSON.stringify(expected, null, 2)
  if (actualStr !== expectedStr) {
    throw new Error(`${message || 'Assertion failed'}\nExpected: ${expectedStr}\nActual: ${actualStr}`)
  }
}

console.log('Testing TypeORM configuration schemas...\n')

// Test MySQL configuration
test('MySQL config with all fields', () => {
  const env = {
    DB_TYPE: 'mysql',
    DB_MYSQL_HOST: 'localhost',
    DB_MYSQL_PORT: '3306',
    DB_MYSQL_USERNAME: 'root',
    DB_MYSQL_PASSWORD: 'password',
    DB_MYSQL_DATABASE: 'testdb',
    DB_MYSQL_LOGGING: 'true',
  }

  const config = createConfig(mysqlSchema, {
    type: 'DB_TYPE',
    host: 'DB_MYSQL_HOST',
    port: 'DB_MYSQL_PORT',
    username: 'DB_MYSQL_USERNAME',
    password: 'DB_MYSQL_PASSWORD',
    database: 'DB_MYSQL_DATABASE',
    logging: 'DB_MYSQL_LOGGING',
  }, env)

  assertEqual(config.type, 'mysql')
  assertEqual(config.host, 'localhost')
  assertEqual(config.port, 3306)
  assertEqual(config.username, 'root')
  assertEqual(config.password, 'password')
  assertEqual(config.database, 'testdb')
  assertEqual(config.logging, true)
})

test('MySQL config with minimal fields', () => {
  const env = {
    DB_TYPE: 'mysql',
  }

  const config = createConfig(mysqlSchema, {
    type: 'DB_TYPE',
    host: 'DB_MYSQL_HOST',
    port: 'DB_MYSQL_PORT',
    username: 'DB_MYSQL_USERNAME',
    password: 'DB_MYSQL_PASSWORD',
    database: 'DB_MYSQL_DATABASE',
    logging: 'DB_MYSQL_LOGGING',
  }, env)

  assertEqual(config.type, 'mysql')
  assertEqual(config.host, undefined)
  assertEqual(config.port, undefined)
  assertEqual(config.username, undefined)
  assertEqual(config.password, undefined)
  assertEqual(config.database, undefined)
  assertEqual(config.logging, undefined)
})

test('MariaDB config with all fields', () => {
  const env = {
    DB_TYPE: 'mariadb',
    DB_MYSQL_HOST: '127.0.0.1',
    DB_MYSQL_PORT: '3307',
    DB_MYSQL_USERNAME: 'maria_user',
    DB_MYSQL_PASSWORD: 'maria_pass',
    DB_MYSQL_DATABASE: 'mariadb',
    DB_MYSQL_LOGGING: 'false',
  }

  const config = createConfig(mysqlSchema, {
    type: 'DB_TYPE',
    host: 'DB_MYSQL_HOST',
    port: 'DB_MYSQL_PORT',
    username: 'DB_MYSQL_USERNAME',
    password: 'DB_MYSQL_PASSWORD',
    database: 'DB_MYSQL_DATABASE',
    logging: 'DB_MYSQL_LOGGING',
  }, env)

  assertEqual(config.type, 'mariadb')
  assertEqual(config.host, '127.0.0.1')
  assertEqual(config.port, 3307)
  assertEqual(config.username, 'maria_user')
  assertEqual(config.password, 'maria_pass')
  assertEqual(config.database, 'mariadb')
  assertEqual(config.logging, false)
})

// Test PostgreSQL configuration
test('PostgreSQL config with all fields', () => {
  const env = {
    DB_TYPE: 'postgres',
    DB_POSTGRES_HOST: 'localhost',
    DB_POSTGRES_PORT: '5432',
    DB_POSTGRES_USERNAME: 'postgres',
    DB_POSTGRES_PASSWORD: 'pgpass',
    DB_POSTGRES_DATABASE: 'pgdb',
    DB_POSTGRES_LOGGING: 'true',
  }

  const config = createConfig(postgresSchema, {
    type: 'DB_TYPE',
    host: 'DB_POSTGRES_HOST',
    port: 'DB_POSTGRES_PORT',
    username: 'DB_POSTGRES_USERNAME',
    password: 'DB_POSTGRES_PASSWORD',
    database: 'DB_POSTGRES_DATABASE',
    logging: 'DB_POSTGRES_LOGGING',
  }, env)

  assertEqual(config.type, 'postgres')
  assertEqual(config.host, 'localhost')
  assertEqual(config.port, 5432)
  assertEqual(config.username, 'postgres')
  assertEqual(config.password, 'pgpass')
  assertEqual(config.database, 'pgdb')
  assertEqual(config.logging, true)
})

test('PostgreSQL config with minimal fields', () => {
  const env = {
    DB_TYPE: 'postgres',
  }

  const config = createConfig(postgresSchema, {
    type: 'DB_TYPE',
    host: 'DB_POSTGRES_HOST',
    port: 'DB_POSTGRES_PORT',
    username: 'DB_POSTGRES_USERNAME',
    password: 'DB_POSTGRES_PASSWORD',
    database: 'DB_POSTGRES_DATABASE',
    logging: 'DB_POSTGRES_LOGGING',
  }, env)

  assertEqual(config.type, 'postgres')
  assertEqual(config.host, undefined)
  assertEqual(config.port, undefined)
  assertEqual(config.username, undefined)
  assertEqual(config.password, undefined)
  assertEqual(config.database, undefined)
  assertEqual(config.logging, undefined)
})

// Test SQLite configuration
test('SQLite config with all fields', () => {
  const env = {
    DB_TYPE: 'sqlite',
    DB_SQLITE_DATABASE: './test.db',
    DB_SQLITE_LOGGING: 'true',
  }

  const config = createConfig(sqliteSchema, {
    type: 'DB_TYPE',
    database: 'DB_SQLITE_DATABASE',
    logging: 'DB_SQLITE_LOGGING',
  }, env)

  assertEqual(config.type, 'sqlite')
  assertEqual(config.database, './test.db')
  assertEqual(config.logging, true)
})

test('SQLite config with minimal fields', () => {
  const env = {
    DB_TYPE: 'sqlite',
    DB_SQLITE_DATABASE: ':memory:',
  }

  const config = createConfig(sqliteSchema, {
    type: 'DB_TYPE',
    database: 'DB_SQLITE_DATABASE',
    logging: 'DB_SQLITE_LOGGING',
  }, env)

  assertEqual(config.type, 'sqlite')
  assertEqual(config.database, ':memory:')
  assertEqual(config.logging, undefined)
})

test('SQLite config fails without database', () => {
  const env = {
    DB_TYPE: 'sqlite',
  }

  const config = createConfig(sqliteSchema, {
    type: 'DB_TYPE',
    database: 'DB_SQLITE_DATABASE',
    logging: 'DB_SQLITE_LOGGING',
  }, env)

  // Should default to ':memory:' when database is not provided
  assertEqual(config.type, 'sqlite')
  assertEqual(config.database, ':memory:', 'Should default to :memory:')
})

// Test number and boolean coercion
test('Port number coercion', () => {
  const env = {
    DB_TYPE: 'mysql',
    DB_MYSQL_PORT: '3306',
  }

  const config = createConfig(mysqlSchema, {
    type: 'DB_TYPE',
    port: 'DB_MYSQL_PORT',
  }, env)

  assertEqual(typeof config.port, 'number')
  assertEqual(config.port, 3306)
})

test('Boolean coercion for true', () => {
  const envs = [
    { DB_TYPE: 'mysql', DB_MYSQL_LOGGING: 'true' },
    { DB_TYPE: 'mysql', DB_MYSQL_LOGGING: '1' },
    { DB_TYPE: 'mysql', DB_MYSQL_LOGGING: 'yes' },
    { DB_TYPE: 'mysql', DB_MYSQL_LOGGING: 'TRUE' },
  ]

  for (const env of envs) {
    const config = createConfig(mysqlSchema, {
      type: 'DB_TYPE',
      logging: 'DB_MYSQL_LOGGING',
    }, env)

    assertEqual(config.logging, true, `Expected true for ${env.DB_MYSQL_LOGGING}`)
  }
})

test('Boolean coercion for false', () => {
  const envs = [
    { DB_TYPE: 'mysql', DB_MYSQL_LOGGING: 'false' },
    { DB_TYPE: 'mysql', DB_MYSQL_LOGGING: '0' },
    { DB_TYPE: 'mysql', DB_MYSQL_LOGGING: 'no' },
    { DB_TYPE: 'mysql', DB_MYSQL_LOGGING: '' },
    { DB_TYPE: 'mysql', DB_MYSQL_LOGGING: 'FALSE' },
  ]

  for (const env of envs) {
    const config = createConfig(mysqlSchema, {
      type: 'DB_TYPE',
      logging: 'DB_MYSQL_LOGGING',
    }, env)

    assertEqual(config.logging, false, `Expected false for ${env.DB_MYSQL_LOGGING}`)
  }
})

console.log('\n✓ All tests passed!')
