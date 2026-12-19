import express from "express";

export function sendStoredCardImage(res, storedImage, cacheControl) {
    const image = storedImage?.match(
        /^data:(image\/(?:png|jpeg|webp));base64,([a-z\d+/=]+)$/i
    );
    if (!image) return res.sendStatus(404);
    return res
        .set({
            "Content-Type": image[1],
            "Cache-Control": cacheControl,
            "X-Content-Type-Options": "nosniff",
        })
        .send(Buffer.from(image[2], "base64"));
}

export const parseCardImage = express.raw({
    type: ["image/png", "image/jpeg", "image/webp"],
    limit: 256 * 1024,
});

export function readCardImage(req) {
    const bytes = req.body;
    if (!Buffer.isBuffer(bytes)) return null;

    const mime = req.is("image/png", "image/jpeg", "image/webp");
    const isPng =
        mime === "image/png" &&
        bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"));
    const isJpeg =
        mime === "image/jpeg" &&
        bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"));
    const isWebp =
        mime === "image/webp" &&
        bytes.toString("ascii", 0, 4) === "RIFF" &&
        bytes.toString("ascii", 8, 12) === "WEBP";
    if (!isPng && !isJpeg && !isWebp) return null;

    return `data:${mime};base64,${bytes.toString("base64")}`;
}
