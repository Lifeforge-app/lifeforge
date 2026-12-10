CREATE TABLE "api_keys__entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"key_id" varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	"icon" varchar(255) NOT NULL,
	"key" varchar(500) NOT NULL,
	"exposable" boolean DEFAULT false NOT NULL,
	"created" timestamp DEFAULT now() NOT NULL,
	"updated" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth__oauth_providers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"provider" varchar(255) NOT NULL UNIQUE,
	"enabled" boolean DEFAULT false NOT NULL,
	"client_id" varchar(500),
	"client_secret" varchar(500),
	"created" timestamp DEFAULT now() NOT NULL,
	"updated" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth__refresh_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"token_hash" varchar(255) NOT NULL,
	"family" varchar(255) NOT NULL,
	"bound_ip" varchar(255) NOT NULL,
	"last_ip" varchar(255) NOT NULL,
	"expires_at" timestamp NOT NULL,
	"revoked" boolean DEFAULT false NOT NULL,
	"last_used_at" timestamp DEFAULT now() NOT NULL,
	"created" timestamp DEFAULT now() NOT NULL,
	"updated" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fonts__font_family_upload" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"display_name" varchar(255) NOT NULL,
	"family" varchar(255) NOT NULL,
	"file" varchar(255) NOT NULL,
	"weight" real DEFAULT 400 NOT NULL,
	"created" timestamp DEFAULT now() NOT NULL,
	"updated" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fonts__pinned_fonts" (
	"family" varchar(255) PRIMARY KEY,
	"created" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"email" varchar(255) NOT NULL UNIQUE,
	"email_visibility" boolean DEFAULT false NOT NULL,
	"verified" boolean DEFAULT false NOT NULL,
	"username" varchar(150) NOT NULL UNIQUE,
	"name" varchar(255),
	"avatar" varchar(255),
	"date_of_birth" varchar(50),
	"theme" varchar(50) DEFAULT 'system' NOT NULL,
	"color" varchar(50),
	"bg_temp" varchar(255),
	"bg_image" varchar(255),
	"backdrop_filters" json,
	"font_family" varchar(255),
	"dashboard_layout" json,
	"api_keys_master_password_hash" varchar(255),
	"two_fa_secret" varchar(255),
	"font_scale" real DEFAULT 1 NOT NULL,
	"border_radius_multiplier" real DEFAULT 1 NOT NULL,
	"bordered" boolean DEFAULT false NOT NULL,
	"language" varchar(50) DEFAULT 'en' NOT NULL,
	"auth_password_hash" varchar(255),
	"created" timestamp DEFAULT now() NOT NULL,
	"updated" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "melvinchia3636___invoice_maker__clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text DEFAULT '' NOT NULL,
	"address" text DEFAULT '' NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"created" timestamp DEFAULT now() NOT NULL,
	"updated" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "melvinchia3636___invoice_maker__invoices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"invoice_number" text DEFAULT '' NOT NULL,
	"bill_to" uuid,
	"date" timestamp DEFAULT now() NOT NULL,
	"due_date" timestamp DEFAULT now() NOT NULL,
	"payment_terms" text DEFAULT '' NOT NULL,
	"po_number" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"shipping_address" text DEFAULT '' NOT NULL,
	"tax_type" text DEFAULT '' NOT NULL,
	"tax_amount" double precision DEFAULT 0 NOT NULL,
	"discount_type" text DEFAULT '' NOT NULL,
	"discount_amount" double precision DEFAULT 0 NOT NULL,
	"shipping_amount" double precision DEFAULT 0 NOT NULL,
	"amount_paid" double precision DEFAULT 0 NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"created" timestamp DEFAULT now() NOT NULL,
	"updated" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "melvinchia3636___invoice_maker__items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"invoice" uuid,
	"description" text DEFAULT '' NOT NULL,
	"quantity" double precision DEFAULT 0 NOT NULL,
	"rate" double precision DEFAULT 0 NOT NULL,
	"order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "melvinchia3636___invoice_maker__receipt_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"receipt" uuid,
	"description" text DEFAULT '' NOT NULL,
	"quantity" double precision DEFAULT 0 NOT NULL,
	"rate" double precision DEFAULT 0 NOT NULL,
	"order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "melvinchia3636___invoice_maker__receipts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"receipt_number" text DEFAULT '' NOT NULL,
	"bill_to" uuid,
	"date" timestamp DEFAULT now() NOT NULL,
	"payment_method" text DEFAULT '' NOT NULL,
	"payment_terms" text DEFAULT '' NOT NULL,
	"reference_number" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"shipping_address" text DEFAULT '' NOT NULL,
	"tax_type" text DEFAULT '' NOT NULL,
	"tax_amount" double precision DEFAULT 0 NOT NULL,
	"discount_type" text DEFAULT '' NOT NULL,
	"discount_amount" double precision DEFAULT 0 NOT NULL,
	"shipping_amount" double precision DEFAULT 0 NOT NULL,
	"amount_paid" double precision DEFAULT 0 NOT NULL,
	"created" timestamp DEFAULT now() NOT NULL,
	"updated" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "melvinchia3636___invoice_maker__settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"company_name" text DEFAULT '' NOT NULL,
	"company_address" text DEFAULT '' NOT NULL,
	"company_reg_no" text DEFAULT '' NOT NULL,
	"company_email" text DEFAULT '' NOT NULL,
	"company_tel_no" text DEFAULT '' NOT NULL,
	"default_logo" text DEFAULT '' NOT NULL,
	"default_payment_terms" text DEFAULT '' NOT NULL,
	"default_notes" text DEFAULT '' NOT NULL,
	"default_tax_rate" double precision DEFAULT 0 NOT NULL,
	"bank_name" text DEFAULT '' NOT NULL,
	"bank_account" text DEFAULT '' NOT NULL,
	"bank_account_name" text DEFAULT '' NOT NULL,
	"currency" text DEFAULT '' NOT NULL,
	"currency_symbol" text DEFAULT '' NOT NULL,
	"invoice_prefix" text DEFAULT '' NOT NULL,
	"next_invoice_number" integer DEFAULT 1 NOT NULL,
	"receipt_prefix" text DEFAULT '' NOT NULL,
	"next_receipt_number" integer DEFAULT 1 NOT NULL,
	"created" timestamp DEFAULT now() NOT NULL,
	"updated" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "files" (
	"key" varchar(512) PRIMARY KEY,
	"original_name" varchar(512) NOT NULL,
	"mime_type" varchar(255) NOT NULL,
	"size" integer NOT NULL,
	"thumbs" jsonb DEFAULT '[]' NOT NULL,
	"module_id" varchar(255) NOT NULL,
	"created" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "melvinchia3636___invoice_maker__invoices" ADD CONSTRAINT "melvinchia3636___invoice_maker__invoices_c1cGNJ0lCIs5_fkey" FOREIGN KEY ("bill_to") REFERENCES "melvinchia3636___invoice_maker__clients"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "melvinchia3636___invoice_maker__items" ADD CONSTRAINT "melvinchia3636___invoice_maker__items_teoHcfqz30pz_fkey" FOREIGN KEY ("invoice") REFERENCES "melvinchia3636___invoice_maker__invoices"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "melvinchia3636___invoice_maker__receipt_items" ADD CONSTRAINT "TGcdzF19UzhQ_fkey" FOREIGN KEY ("receipt") REFERENCES "melvinchia3636___invoice_maker__receipts"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "melvinchia3636___invoice_maker__receipts" ADD CONSTRAINT "melvinchia3636___invoice_maker__receipts_MuqJ5YKWp8FK_fkey" FOREIGN KEY ("bill_to") REFERENCES "melvinchia3636___invoice_maker__clients"("id") ON DELETE SET NULL;