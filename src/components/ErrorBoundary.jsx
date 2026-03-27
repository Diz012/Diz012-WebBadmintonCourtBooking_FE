import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
                    <div className="text-6xl">⚠️</div>
                    <h2 className="text-2xl font-bold text-white">Đã xảy ra lỗi hệ thống</h2>
                    <p className="text-gray-400 max-w-md">
                        Trang web gặp sự cố không mong muốn. Đừng lo lắng, hãy thử tải lại trang hoặc quay lại sau.
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-6 py-2 bg-primary text-black font-bold rounded-xl hover:bg-primary-dark transition-all"
                    >
                        Tải lại trang
                    </button>
                    {process.env.NODE_ENV === 'development' && (
                        <pre className="mt-4 p-4 bg-red-900/20 border border-red-500/50 rounded-lg text-red-400 text-xs overflow-auto max-w-full">
                            {this.state.error?.toString()}
                        </pre>
                    )}
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
