import path from "path";

export default ({ env }) => ({
  connection: {
    client: env("DATABASE_CLIENT", "sqlite"),
    connection: {
      filename: path.resolve(
        process.cwd(),
        env("DATABASE_FILENAME", ".tmp/data.db"),
      ),
    },
    useNullAsDefault: true,
    acquireConnectionTimeout: env.int("DATABASE_CONNECTION_TIMEOUT", 60000),
  },
});
