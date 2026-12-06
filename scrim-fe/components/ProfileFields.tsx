export type ProfileValues = { familyName?: string; givenName?: string; birthMonth?: string };

export function ProfileFields({ familyName, givenName, birthMonth }: ProfileValues) {
  const inputClass = "min-w-0 w-full rounded-lg border border-line bg-court px-3 py-2.5 text-white";
  const [year = "", month = ""] = birthMonth?.split("-") ?? [];
  const currentYear = new Date().getUTCFullYear();
  const years = Array.from({ length: currentYear - 1900 + 1 }, (_, index) => String(currentYear - index));
  if (year && !years.includes(year)) years.push(year);

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold">
          Овог
          <input name="familyName" autoComplete="family-name" defaultValue={familyName} maxLength={100} required className={inputClass} />
        </label>
        <label className="grid gap-2 text-sm font-semibold">
          Нэр
          <input name="givenName" autoComplete="given-name" defaultValue={givenName} maxLength={100} required className={inputClass} />
        </label>
      </div>
      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-semibold">Төрсөн он, сар</legend>
        <div className="grid grid-cols-2 gap-3">
          <select aria-label="Төрсөн он" name="birthYear" autoComplete="bday-year" defaultValue={year} required className={inputClass}>
            <option value="" disabled>Он сонгох</option>
            {years.map((value) => <option key={value} value={value}>{value} он</option>)}
          </select>
          <select aria-label="Төрсөн сар" name="birthMonthNumber" autoComplete="bday-month" defaultValue={month} required className={inputClass}>
            <option value="" disabled>Сар сонгох</option>
            {Array.from({ length: 12 }, (_, index) => {
              const number = index + 1;
              return <option key={number} value={String(number).padStart(2, "0")}>{number}-р сар</option>;
            })}
          </select>
        </div>
      </fieldset>
    </>
  );
}
