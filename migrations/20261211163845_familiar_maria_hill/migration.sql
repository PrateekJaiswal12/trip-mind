CREATE TABLE "trip" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"origin" text NOT NULL,
	"destination" text NOT NULL,
	"start_date" date NOT NULL,
	"days" integer NOT NULL,
	"budget" integer NOT NULL,
	"preferences" text,
	"status" text NOT NULL,
	"plan" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "trip_userId_idx" ON "trip" ("user_id");--> statement-breakpoint
ALTER TABLE "trip" ADD CONSTRAINT "trip_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;