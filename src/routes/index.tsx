import { createFileRoute } from "@tanstack/react-router";
import { BooksApp } from "@/components/books-app";

export const Route = createFileRoute("/")({ component: BooksApp });
