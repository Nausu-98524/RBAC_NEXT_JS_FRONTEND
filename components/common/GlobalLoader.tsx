const GlobalLoader = () => {
    return (
        <div className="fixed inset-0 z-50">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />

            {/* Loader */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#1649A2] border-t-white" />
            </div>
        </div>
    );
};

export default GlobalLoader;
