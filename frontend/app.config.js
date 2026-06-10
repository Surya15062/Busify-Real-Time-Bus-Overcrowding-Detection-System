import 'dotenv/config';

export default {
    expo: {
        name: "Busify",
        description: "Real-Time Bus Overcrowding Detection and Monitoring System",
        slug: "busify",
        version: "1.0.0",
        orientation: "portrait",
        icon: "./assets/icon.png",
        userInterfaceStyle: "light",
        newArchEnabled: true,
        splash: {
            image: "./assets/splash-icon.png",
            resizeMode: "contain",
            backgroundColor: "#ffffff"
        },
        ios: {
            supportsTablet: true,
            ...(process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY && {
                config: {
                    googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY
                }
            })
        },
        android: {
            adaptiveIcon: {
                foregroundImage: "./assets/adaptive-icon.png",
                backgroundColor: "#ffffff"
            },
            edgeToEdgeEnabled: true,
            ...(process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY && {
                config: {
                    googleMaps: {
                        apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY
                    }
                }
            })
        },
        web: {
            favicon: "./assets/favicon.png"
        }
    }
};
