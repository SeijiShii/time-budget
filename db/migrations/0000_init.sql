CREATE TABLE "activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"archived_at" timestamp with time zone,
	CONSTRAINT "activities_name_len" CHECK (char_length("activities"."name") BETWEEN 1 AND 100)
);
--> statement-breakpoint
CREATE TABLE "cost_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text,
	"provider" text NOT NULL,
	"metric" text NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "time_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"activity_id" uuid NOT NULL,
	"started_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"duration_min" integer NOT NULL,
	"mood" smallint DEFAULT 0 NOT NULL,
	"logged_date" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "entries_duration_valid" CHECK ("time_entries"."duration_min" > 0 AND "time_entries"."duration_min" % 15 = 0),
	CONSTRAINT "entries_mood_range" CHECK ("time_entries"."mood" BETWEEN -2 AND 2)
);
--> statement-breakpoint
ALTER TABLE "time_entries" ADD CONSTRAINT "time_entries_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activities_user_archived_idx" ON "activities" USING btree ("user_id","archived_at");--> statement-breakpoint
CREATE INDEX "entries_user_date_idx" ON "time_entries" USING btree ("user_id","logged_date");--> statement-breakpoint
CREATE INDEX "entries_user_activity_idx" ON "time_entries" USING btree ("user_id","activity_id");