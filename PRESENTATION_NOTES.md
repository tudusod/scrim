# SCRIMMAGE танилцуулгын ярих тэмдэглэл

## Хугацаа

Нийт 5–7 минут. `scrim-presentation.html` файлыг browser-оор нээгээд `←`/`→` товч эсвэл keyboard-ийн сум ашиглана.

## Ярих дараалал

1. **Нээлт:** SCRIMMAGE нь сургуулийн сагсан бөмбөгийн багуудыг тоглолт олоход холбодог платформ гэж хэлнэ.
2. **Асуудал:** Чат, танилын хүрээнд тархсан мэдээллийг нэг системд төвлөрүүлсэн.
3. **Feature:** Coach баг үүсгэнэ, тоглогч урина, match зар тавина. Нөгөө баг хүсэлт илгээнэ, coach зөвшөөрнө.
4. **Architecture:** Browser → Next.js → Express API → Mongoose → MongoDB гэсэн урсгал.
5. **Schema:** User, Team, Invitation, Match гэсэн гол collection-ууд; ID-аар холбоно.
6. **Security:** Password bcrypt hash, login JWT token, coach-only үйлдлүүд authentication-оор хамгаалагдана.
7. **Demo:** Login → My team → зар тавих → өөр багийн хүсэлт → accept → database-ийн match status.
8. **Дүгнэлт:** Зар тавихаас гадна хүсэлт, баталгаажуулалттай тул тоглолт зохион байгуулах бүрэн workflow.

## Багш асуувал хэлэх богино хариултууд

- **Яагаад MongoDB?** Манай data нь document хэлбэртэй, зураг болон `requests[]` шиг nested data хадгалах шаардлагатай тул уян хатан.
- **Яагаад backend тусдаа вэ?** Нууцлалтай logic, authentication, database query-г browser-оос салгаж хамгаална.
- **Coach ба player ялгаа?** JWT доторх user role-ийг шалгаж, баг үүсгэх/урих/зар батлах эрхийг coach-д өгсөн.
- **Match request яаж ажилладаг?** POST request хийхэд match-ийн `requests[]` дотор нэмэгдэж, coach accept хийхэд `status` болон `acceptedRequestId` шинэчлэгдэнэ.
- **Ирээдүйн сайжруулалт?** Email/notification, календарь, статистик, admin moderation нэмэх боломжтой.


Тоглолтын зар нэг feed дээр
Багууд хүсэлт илгээж, хүлээн авч тохирно
Баг, тоглогчийн profile хадгалагдана