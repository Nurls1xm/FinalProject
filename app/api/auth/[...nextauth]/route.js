import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

// Временное хранилище пользователей (в памяти)
// TODO: Заменить на реальную БД после настройки PostgreSQL
let tempUsers = [];

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email және пароль қажет");
        }

        try {
          // Попытка использовать Prisma
          try {
            const prisma = (await import('@/lib/prisma')).default;
            
            const user = await prisma.user.findUnique({
              where: {
                email: credentials.email
              }
            });

            if (!user || !user.password) {
              throw new Error("Пайдаланушы табылмады");
            }

            const isPasswordValid = await bcrypt.compare(
              credentials.password,
              user.password
            );

            if (!isPasswordValid) {
              throw new Error("Қате пароль");
            }

            return {
              id: user.id,
              email: user.email,
              name: user.name,
              image: user.image,
              createdAt: user.createdAt,
            };
          } catch (dbError) {
            console.warn('БД недоступна, используется временное хранилище:', dbError.message);
            
            // Fallback: временное хранилище
            const user = tempUsers.find(u => u.email === credentials.email);
            
            if (!user) {
              throw new Error("Пайдаланушы табылмады");
            }

            const isPasswordValid = await bcrypt.compare(
              credentials.password,
              user.password
            );

            if (!isPasswordValid) {
              throw new Error("Қате пароль");
            }

            return {
              id: user.id,
              email: user.email,
              name: user.name,
              image: user.image,
              createdAt: user.createdAt,
            };
          }
        } catch (error) {
          console.error("Auth error:", error);
          throw new Error(error.message || "Аутентификация қатесі");
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
    signOut: "/",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // При первом входе
      if (user) {
        token.id = user.id;
        token.email = user.email;
        // ИСПРАВЛЕНИЕ: Убираем дубли из имени
        const nameParts = (user.name || '').trim().split(' ').filter(Boolean);
        const uniqueParts = [];
        const seen = new Set();
        nameParts.forEach(part => {
          const lower = part.toLowerCase();
          if (!seen.has(lower)) {
            seen.add(lower);
            uniqueParts.push(part);
          }
        });
        token.name = uniqueParts.join(' ') || user.email?.split('@')[0] || 'User';
        token.image = user.image;
        token.createdAt = user.createdAt;
      }
      
      // При обновлении сессии (update trigger)
      if (trigger === "update" && session) {
        // Обновляем токен с новыми данными
        if (session.name) token.name = session.name;
        if (session.email) token.email = session.email;
      }
      
      // Периодически обновляем данные из БД (каждые 5 минут)
      const shouldUpdate = !token.lastUpdated || Date.now() - token.lastUpdated > 5 * 60 * 1000;
      if (shouldUpdate && token.id) {
        try {
          const prisma = (await import('@/lib/prisma')).default;
          const user = await prisma.user.findUnique({
            where: { id: token.id },
            select: { id: true, name: true, email: true, image: true, createdAt: true }
          });
          
          if (user) {
            token.name = user.name;
            token.email = user.email;
            token.image = user.image;
            token.lastUpdated = Date.now();
          }
        } catch (error) {
          console.error('Ошибка обновления токена:', error);
        }
      }
      
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.name = token.name;
        session.user.image = token.image;
        session.user.createdAt = token.createdAt;
      }
      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "development",
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

// Экспорт для использования в register API
export { tempUsers };
