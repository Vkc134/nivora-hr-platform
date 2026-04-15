import React from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";

const DownloadButton = ({ onClick, isLoading, disabled }) => {
    return (
        <Button
            className="w-full h-12 text-lg font-black tracking-wider uppercase mt-6 relative overflow-hidden group shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-shadow active:scale-[0.98]"
            onClick={onClick}
            disabled={disabled || isLoading}
        >
            <div className="absolute inset-x-0 -bottom-1 h-3 bg-gradient-to-t from-black/20 to-transparent group-hover:h-8 transition-all duration-300" />
            {isLoading ? (
                <>
                    <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                    Generating Document...
                </>
            ) : (
                <>
                    <Download className="w-5 h-5 mr-3" />
                    Download Resume
                </>
            )}
        </Button>
    );
};

export default DownloadButton;
