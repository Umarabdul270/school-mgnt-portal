CREATE TYPE "public"."application_status" AS ENUM('SUBMITTED', 'UNDER_REVIEW', 'ADDITIONAL_INFO_REQUIRED', 'APPROVED', 'REJECTED', 'ENROLLED');--> statement-breakpoint
CREATE TYPE "public"."student_status" AS ENUM('ACTIVE', 'GRADUATED', 'WITHDRAWN', 'SUSPENDED');--> statement-breakpoint
CREATE TYPE "public"."teacher_application_status" AS ENUM('SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'SELECTED', 'UNSUCCESSFUL', 'WITHDRAWN');--> statement-breakpoint
CREATE TYPE "public"."vacancy_status" AS ENUM('OPEN', 'CLOSED');--> statement-breakpoint
ALTER TYPE "public"."role" ADD VALUE 'ADMISSION_OFFICER';--> statement-breakpoint
ALTER TYPE "public"."role" ADD VALUE 'RECRUITMENT_OFFICER';--> statement-breakpoint
ALTER TYPE "public"."role" ADD VALUE 'FINANCE_OFFICER';--> statement-breakpoint
ALTER TYPE "public"."role" ADD VALUE 'CONTENT_ADMIN';--> statement-breakpoint
CREATE TABLE "application_documents" (
	"id" text PRIMARY KEY NOT NULL,
	"application_id" text NOT NULL,
	"doc_type" text NOT NULL,
	"original_name" text NOT NULL,
	"file_path" text NOT NULL,
	"verified" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_messages" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"message" text NOT NULL,
	"read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "news_posts" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"excerpt" text,
	"body" text NOT NULL,
	"published_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "news_posts_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "student_applications" (
	"id" text PRIMARY KEY NOT NULL,
	"ref_no" text NOT NULL,
	"child_first_name" text NOT NULL,
	"child_last_name" text NOT NULL,
	"child_dob" date NOT NULL,
	"gender" text,
	"applied_class_id" text NOT NULL,
	"previous_school" text,
	"guardian_first_name" text NOT NULL,
	"guardian_last_name" text NOT NULL,
	"guardian_relationship" text NOT NULL,
	"guardian_phone" text NOT NULL,
	"guardian_alt_phone" text,
	"guardian_email" text,
	"guardian_address" text NOT NULL,
	"emergency_contact" text,
	"status" "application_status" DEFAULT 'SUBMITTED' NOT NULL,
	"admin_notes" text,
	"reviewed_by_id" text,
	"enrolled_student_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "student_applications_ref_no_unique" UNIQUE("ref_no")
);
--> statement-breakpoint
CREATE TABLE "teacher_applications" (
	"id" text PRIMARY KEY NOT NULL,
	"ref_no" text NOT NULL,
	"vacancy_id" text NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"date_of_birth" date,
	"gender" text,
	"phone" text NOT NULL,
	"email" text NOT NULL,
	"address" text,
	"subject_specialisation" text,
	"qualifications" text NOT NULL,
	"certifications" text,
	"experience_years" integer,
	"previous_institution" text,
	"cv_path" text,
	"certificate_paths" text[],
	"photo_path" text,
	"referees" text,
	"status" "teacher_application_status" DEFAULT 'SUBMITTED' NOT NULL,
	"admin_notes" text,
	"reviewed_by_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "teacher_applications_ref_no_unique" UNIQUE("ref_no")
);
--> statement-breakpoint
CREATE TABLE "vacancies" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"subjects" text,
	"qualifications" text,
	"deadline" date,
	"status" "vacancy_status" DEFAULT 'OPEN' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "status" "student_status" DEFAULT 'ACTIVE' NOT NULL;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "photo_path" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "previous_school" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "admission_date" date;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "father_name" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "mother_name" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "guardian_name" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "guardian_phone" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "alt_phone" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "guardian_email" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "guardian_address" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "emergency_contact" text;--> statement-breakpoint
ALTER TABLE "student_profiles" ADD COLUMN "medical_notes" text;--> statement-breakpoint
ALTER TABLE "application_documents" ADD CONSTRAINT "application_documents_application_id_student_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."student_applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_applications" ADD CONSTRAINT "student_applications_applied_class_id_classes_id_fk" FOREIGN KEY ("applied_class_id") REFERENCES "public"."classes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_applications" ADD CONSTRAINT "student_applications_reviewed_by_id_users_id_fk" FOREIGN KEY ("reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_applications" ADD CONSTRAINT "student_applications_enrolled_student_id_student_profiles_id_fk" FOREIGN KEY ("enrolled_student_id") REFERENCES "public"."student_profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teacher_applications" ADD CONSTRAINT "teacher_applications_vacancy_id_vacancies_id_fk" FOREIGN KEY ("vacancy_id") REFERENCES "public"."vacancies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teacher_applications" ADD CONSTRAINT "teacher_applications_reviewed_by_id_users_id_fk" FOREIGN KEY ("reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "student_applications_ref_uniq" ON "student_applications" USING btree ("ref_no");--> statement-breakpoint
CREATE UNIQUE INDEX "teacher_applications_ref_uniq" ON "teacher_applications" USING btree ("ref_no");