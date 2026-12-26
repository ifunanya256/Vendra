import { defineRelations } from "drizzle-orm";
import {
  integer,
  pgTable,
  varchar,
  uuid,
  timestamp,
  text,
  pgEnum,
  index,
  primaryKey,
  unique,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["user", "admin"]);
export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "paid",
  "shipped",
  "cancelled",
]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
};

export const userTable = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  username: varchar().notNull().unique(),
  email: varchar().notNull().unique(),
  password: varchar().notNull(),
  role: roleEnum("role").notNull().default("user"),
  ...timestamps,
});

export const productsTable = pgTable("products", {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 150 }).notNull(),
  description: text(),
  imageUrl: text("image_url"),
  price: integer().notNull(),
  stock: integer().notNull().default(0),
  ...timestamps,
});

export const categoriesTable = pgTable("categories", {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 80 }).notNull().unique(),
  slug: varchar({ length: 80 }).notNull().unique(),
});

export const productCategoriesTable = pgTable(
  "product_categories",
  {
    productId: uuid("product_id")
      .notNull()
      .references(() => productsTable.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categoriesTable.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.productId, t.categoryId] })],
);

export const ordersTable = pgTable(
  "orders",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => userTable.id),
    status: orderStatusEnum("status").notNull().default("pending"),
    ...timestamps,
  },
  (t) => [index("orders_user_id_idx").on(t.userId)],
);

export const orderItemsTable = pgTable(
  "order_items",
  {
    id: uuid().primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => ordersTable.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => productsTable.id),
    quantity: integer().notNull(),
    unitPrice: integer("unit_price").notNull(),
  },
  (t) => [index("order_items_order_id_idx").on(t.orderId)],
);

export const cartsTable = pgTable("carts", {
  id: uuid().primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => userTable.id, { onDelete: "cascade" }),
  ...timestamps,
});

export const cartItemsTable = pgTable(
  "cart_items",
  {
    id: uuid().primaryKey().defaultRandom(),
    cartId: uuid("cart_id")
      .notNull()
      .references(() => cartsTable.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => productsTable.id, { onDelete: "cascade" }),
    quantity: integer().notNull().default(1),
    ...timestamps,
  },
  (t) => [unique().on(t.cartId, t.productId)],
);

export const relations = defineRelations(
  {
    userTable,
    productsTable,
    categoriesTable,
    productCategoriesTable,
    ordersTable,
    orderItemsTable,
    cartsTable,
    cartItemsTable,
  },
  (r) => ({
    userTable: {
      orders: r.many.ordersTable(),
      cart: r.one.cartsTable({ from: r.userTable.id, to: r.cartsTable.userId }),
    },
    productsTable: { productCategories: r.many.productCategoriesTable() },
    categoriesTable: { productCategories: r.many.productCategoriesTable() },
    productCategoriesTable: {
      product: r.one.productsTable({
        from: r.productCategoriesTable.productId,
        to: r.productsTable.id,
      }),
      category: r.one.categoriesTable({
        from: r.productCategoriesTable.categoryId,
        to: r.categoriesTable.id,
      }),
    },
    ordersTable: {
      user: r.one.userTable({ from: r.ordersTable.userId, to: r.userTable.id }),
      items: r.many.orderItemsTable(),
    },
    orderItemsTable: {
      order: r.one.ordersTable({
        from: r.orderItemsTable.orderId,
        to: r.ordersTable.id,
      }),
      product: r.one.productsTable({
        from: r.orderItemsTable.productId,
        to: r.productsTable.id,
      }),
    },
    cartsTable: {
      user: r.one.userTable({ from: r.cartsTable.userId, to: r.userTable.id }),
      items: r.many.cartItemsTable(),
    },
    cartItemsTable: {
      cart: r.one.cartsTable({
        from: r.cartItemsTable.cartId,
        to: r.cartsTable.id,
      }),
      product: r.one.productsTable({
        from: r.cartItemsTable.productId,
        to: r.productsTable.id,
      }),
    },
  }),
);
