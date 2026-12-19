import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Whether the signed-in reader has saved this book.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ favorited: false, signedIn: false });

  const { id } = await params;
  const row = await prisma.bookFavorite.findUnique({
    where: { userId_bookId: { userId, bookId: id } },
    select: { id: true },
  });
  return NextResponse.json({ favorited: !!row, signedIn: true });
}

// Saves the book to the reader's library, or removes it if it's already saved.
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: "Log in to save books" }, { status: 401 });
  }

  const { id } = await params;
  const book = await prisma.book.findUnique({ where: { id }, select: { id: true } });
  if (!book) return NextResponse.json({ error: "Book not found" }, { status: 404 });

  const existing = await prisma.bookFavorite.findUnique({
    where: { userId_bookId: { userId, bookId: id } },
    select: { id: true },
  });
  if (existing) {
    await prisma.bookFavorite.delete({ where: { id: existing.id } });
    return NextResponse.json({ favorited: false });
  }

  await prisma.bookFavorite.create({ data: { userId, bookId: id } });
  return NextResponse.json({ favorited: true });
}
