import { DateWheelPicker } from "./DateWheelPicker";

export type ProfileValues = {
    familyName?: string;
    givenName?: string;
    birthMonth?: string;
};

export function ProfileFields({
    familyName,
    givenName,
    birthMonth,
}: ProfileValues) {
    const inputClass =
        "min-h-11 min-w-0 w-full rounded-xl border border-line bg-court px-3 py-2.5 text-white [color-scheme:dark]";

    return (
        <>
            <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-semibold">
                    Овог
                    <input
                        name="familyName"
                        autoComplete="family-name"
                        defaultValue={familyName}
                        maxLength={100}
                        required
                        className={inputClass}
                    />
                </label>
                <label className="grid gap-2 text-sm font-semibold">
                    Нэр
                    <input
                        name="givenName"
                        autoComplete="given-name"
                        defaultValue={givenName}
                        maxLength={100}
                        required
                        className={inputClass}
                    />
                </label>
            </div>
            <DateWheelPicker mode="birth" initial={birthMonth} />
        </>
    );
}
