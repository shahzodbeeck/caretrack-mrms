import React from 'react';
import {Navigate} from "react-router";

// The platform index redirects straight to the dashboard.
export const PlatformHomePage = () => {
    return <Navigate to="dashboard" replace/>;
}
