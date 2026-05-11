import { NextResponse } from "next/dist/server/web/spec-extension/response";
import type { NextRequest } from "next/dist/server/web/spec-extension/request";

export function middleware(request: NextRequest) {
  // Ambil cookie token dan role
  const token = request.cookies.get("token")?.value;
  const role = request.cookies.get("role")?.value;

  const path = request.nextUrl.pathname;

  // 1. Jika user SUDAH login tapi mencoba akses halaman login
  if (token && path.startsWith("/login")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // 2. Jika user BELUM login tapi mencoba akses halaman yang diproteksi
  if (
    !token &&
    (path.startsWith("/dashboard") ||
      path.startsWith("/absensi") ||
      path.startsWith("/profile"))
  ) {
    const loginUrl = new URL("/login", request.url);
    // Opsional: Simpan URL yang ingin dituju untuk redirect balik setelah login
    loginUrl.searchParams.set("callbackUrl", path);
    return NextResponse.redirect(loginUrl);
  }

  // 3. Proteksi Khusus Admin (Opsional)
  // Misalnya halaman /dashboard/karyawan hanya boleh diakses admin
  if (path.startsWith("/absensi") && role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  if (path.startsWith("/karyawan") && role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  const response = NextResponse.next();
  if (path !== "/login") {
    response.headers.set(
      "Cache-Control",
      "no-store, max-age=0, must-revalidate",
    );
  }

  response.headers.set("Cache-Control", "no-store, max-age=0, must-revalidate");
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/absensi/:path*",
    "/profile/:path*",
    "/karyawan/:path*",
    "/login",
  ],
};
