import { Express, Request, Response } from "express";
import jwt from "jsonwebtoken";

const POLO_API_BASE_URL = "http://localhost:8081/";
const AUTH_COOKIE_NAME = "appRestCookie";



type PoloAuthorizeResponse = {
    auth?: boolean;
    token?: string;
    expiryDate?: string;
    [key: string]: unknown;
};

type TokenVerifyResponse = {
    auth?: boolean;
    decoded?: {
        id?: string;
        chainId?: string;
        appId?: string;
    };
    [key: string]: unknown;
};

async function authorizeRestaurant(req: Request, res: Response) {
    const { restaurantId, appId } = req.body;

    if (!restaurantId || !appId) {
        return res.status(400).send({
            message: "restaurantId and appId are required.",
        });
    }

    try {
        const poloResponse = await fetch(new URL("auth/v1/restaurants/authorize", POLO_API_BASE_URL), {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${process.env.POLO_APP_API_KEY}`,
            },
            body: JSON.stringify({
                restaurantId,
                appId,
            }),
        });

        const payload = (await poloResponse.json()) as PoloAuthorizeResponse;

        if (!poloResponse.ok) {
            throw new Error(
                (payload && (String(payload.message || "") || String(payload.error || ""))) ||
                    `Request failed with status ${poloResponse.status}.`,
            );
        }

        return res.status(200).send(payload);
    } catch (error) {
        console.error(error);
        return res.status(500).send({
            message: error instanceof Error ? error.message : "Error authorizing restaurant.",
        });
    }
}

async function setFrontendCookie(req: Request, res: Response) {
    const { token, restaurantId, platform } = req.body;

    if (!token || !restaurantId) {
        return res.status(400).send({
            message: "token and restaurantId are required.",
        });
    }

    try {
        const verificationResponse = await fetch(new URL("auth/v1/restaurants/token/verify", POLO_API_BASE_URL), {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${process.env.POLO_APP_API_KEY}`,
            },
            body: JSON.stringify({
                token,
            }),
        });

        const verification = (await verificationResponse.json()) as TokenVerifyResponse;

        console.log(verification);

        if (!verificationResponse.ok) {
            throw new Error(
                (verification && (String(verification.message || "") || String(verification.error || ""))) ||
                    `Request failed with status ${verificationResponse.status}.`,
            );
        }

        if (!verification.auth || !verification.decoded?.id || verification.decoded.id !== String(restaurantId)) {
            return res.status(401).send({
                message: "Invalid token.",
            });
        }

        const signedToken = jwt.sign(
            {
                appId: verification.decoded.appId,
                restaurantId: verification.decoded.id,
                chainId: verification.decoded.chainId
            },
            process.env.AUTH_COOKIE_SECRET!,
            { expiresIn: "14d" },
        );

        res.cookie(AUTH_COOKIE_NAME, signedToken, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 14 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).send({
            message: "Cookie set.",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).send({
            message: error instanceof Error ? error.message : "Error setting frontend auth cookie.",
        });
    }
}

export default function registerRoutes(app: Express) {
    app.post("/auth/v1/restaurants/authorize", authorizeRestaurant);
    app.post("/auth/v1/polo/frontend", setFrontendCookie);
}
