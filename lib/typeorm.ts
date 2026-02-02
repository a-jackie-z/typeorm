import { DataSource, DataSourceOptions } from 'typeorm'
import { z } from 'zod'
import { createConfig } from '@a_jackie_z/config'
import { SnakeNamingStrategy } from 'typeorm-naming-strategies'

export const mysqlSchema = z.object({
  type: z.literal('mysql').or(z.literal('mariadb')),
  host: z.string().min(1, 'Database host is required').optional(),
  port: z.number().int('Port must be an integer').positive('Port must be positive').optional(),
  username: z.string().min(1, 'Database username is required').optional(),
  password: z.string().optional(),
  database: z.string().min(1, 'Database name is required').optional(),
  logging: z.boolean().optional(),
})

export const postgresSchema = z.object({
  type: z.literal('postgres'),
  host: z.string().min(1, 'Database host is required').optional(),
  port: z.number().int('Port must be an integer').positive('Port must be positive').optional(),
  username: z.string().min(1, 'Database username is required').optional(),
  password: z.string().optional(),
  database: z.string().min(1, 'Database name is required').optional(),
  logging: z.boolean().optional(),
})

export const sqliteSchema = z.object({
  type: z.literal('sqlite'),
  database: z.string().min(1, 'Database path is required').default(':memory:'),
  logging: z.boolean().optional(),
})

const configSchema = z.discriminatedUnion('type', [
  mysqlSchema,
  postgresSchema,
  sqliteSchema,
])

type ConfigType = z.infer<typeof configSchema>

function getConfigForType(env: Record<string, string | undefined> = process.env as Record<string, string | undefined>): ConfigType {
  const dbType = env.DB_TYPE as 'mysql' | 'mariadb' | 'postgres' | 'sqlite' | undefined

  if (dbType === 'mysql' || dbType === 'mariadb') {
    return createConfig(mysqlSchema, {
      type: 'DB_TYPE',
      host: 'DB_MYSQL_HOST',
      port: 'DB_MYSQL_PORT',
      username: 'DB_MYSQL_USERNAME',
      password: 'DB_MYSQL_PASSWORD',
      database: 'DB_MYSQL_DATABASE',
      logging: 'DB_MYSQL_LOGGING',
    }, env)
  }

  if (dbType === 'postgres') {
    return createConfig(postgresSchema, {
      type: 'DB_TYPE',
      host: 'DB_POSTGRES_HOST',
      port: 'DB_POSTGRES_PORT',
      username: 'DB_POSTGRES_USERNAME',
      password: 'DB_POSTGRES_PASSWORD',
      database: 'DB_POSTGRES_DATABASE',
      logging: 'DB_POSTGRES_LOGGING',
    }, env)
  }

  // Default to sqlite
  return createConfig(sqliteSchema, {
    type: 'DB_TYPE',
    database: 'DB_SQLITE_DATABASE',
    logging: 'DB_SQLITE_LOGGING',
  }, {
    ...env,
    DB_TYPE: env.DB_TYPE ?? 'sqlite',
  })
}

const config = getConfigForType()

export function createOrm(options: Partial<DataSourceOptions> = {}) {
  const mergeOptions: DataSourceOptions = {
    logging: ['migration', 'schema', 'error'],
    migrationsRun: true,
    namingStrategy: new SnakeNamingStrategy(),
    synchronize: false,
    ...config,
    ...options,
    type: options.type ?? config.type,
  } as DataSourceOptions

  return new DataSource(mergeOptions)
}
