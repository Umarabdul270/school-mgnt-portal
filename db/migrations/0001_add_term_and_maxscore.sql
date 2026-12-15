DROP INDEX "results_uniq";--> statement-breakpoint
ALTER TABLE "assessment_types" ADD COLUMN "max_score" real NOT NULL;--> statement-breakpoint
ALTER TABLE "results" ADD COLUMN "term_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "results" ADD CONSTRAINT "results_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "results_uniq" ON "results" USING btree ("enrollment_id","subject_assignment_id","assessment_type_id","term_id");