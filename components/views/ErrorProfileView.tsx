import React, { useEffect, useRef } from 'react';
import type { HistoryEntry } from '../../types';
import ActivityContainer from '../common/ActivityContainer';
import { learningResources } from '../../constants';
import Chart from 'chart.js/auto';

const ErrorProfileView: React.FC = () => {
    const donutChartRef = useRef<HTMLCanvasElement | null>(null);
    const barChartRef = useRef<HTMLCanvasElement | null>(null);
    const chartInstances = useRef<{ donut?: Chart, bar?: Chart }>({});

    useEffect(() => {
        const history: HistoryEntry[] = JSON.parse(localStorage.getItem('writingHistory') || '[]')
            .filter((e: any) => e && e.allErrors && Array.isArray(e.allErrors));
        
        if (history.length === 0) return;

        const allErrors = history.flatMap(entry => entry.allErrors);
        const errorCounts = allErrors.reduce((acc: Record<string, number>, error) => {
            const key = error.error_type === 'Grammar' && error.sub_type && error.sub_type !== 'N/A' ? error.sub_type : error.error_type;
            acc[key] = (acc[key] || 0) + 1;
            return acc;
        }, {});
        
        if (chartInstances.current.donut) chartInstances.current.donut.destroy();
        if (donutChartRef.current) {
            const ctx = donutChartRef.current.getContext('2d');
            if (ctx) {
                chartInstances.current.donut = new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        labels: Object.keys(errorCounts),
                        datasets: [{
                            data: Object.values(errorCounts),
                            backgroundColor: ['#dc3545', '#ffc107', '#0d6efd', '#198754', '#6c757d', '#fd7e14', '#6f42c1', '#6610f2', '#d63384'],
                            borderColor: '#fff',
                            borderWidth: 2
                        }]
                    },
                    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
                });
            }
        }
        
        const barChartData = history.slice(0, 10).reverse().map((entry, index) => ({
            label: `Bài #${history.length - index}`,
            grammar: entry.allErrors.filter(e => e.error_type === 'Grammar').length,
            other: entry.allErrors.filter(e => e.error_type !== 'Grammar').length,
            wordCount: entry.wordCount || 0
        }));

        if (chartInstances.current.bar) chartInstances.current.bar.destroy();
        if (barChartRef.current) {
             const ctx = barChartRef.current.getContext('2d');
             if (ctx) {
                chartInstances.current.bar = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: barChartData.map(d => d.label),
                        datasets: [
                            { label: 'Lỗi Ngữ pháp', data: barChartData.map(d => d.grammar), backgroundColor: 'rgba(220, 53, 69, 0.7)', yAxisID: 'y' },
                            { label: 'Lỗi Khác', data: barChartData.map(d => d.other), backgroundColor: 'rgba(255, 193, 7, 0.7)', yAxisID: 'y' },
                            { type: 'line', label: 'Số từ', data: barChartData.map(d => d.wordCount), borderColor: 'rgba(13, 110, 253, 0.8)', fill: false, tension: 0.1, yAxisID: 'y1' }
                        ]
                    },
                    options: { 
                        responsive: true, maintainAspectRatio: false, 
                        scales: { 
                            x: { stacked: true }, 
                            y: { stacked: true, beginAtZero: true, title: { display: true, text: 'Số lỗi' } }, 
                            y1: { type: 'linear', position: 'right', min: 200, grid: { drawOnChartArea: false }, title: { display: true, text: 'Số từ' } }
                        } 
                    }
                });
             }
        }

        return () => {
            if (chartInstances.current.donut) chartInstances.current.donut.destroy();
            if (chartInstances.current.bar) chartInstances.current.bar.destroy();
        };

    }, []);

    const history: HistoryEntry[] = JSON.parse(localStorage.getItem('writingHistory') || '[]')
        .filter((e: any) => e && e.allErrors && Array.isArray(e.allErrors));
    
    if (history.length === 0) {
        return <ActivityContainer title="Hồ sơ lỗi cá nhân" description="Phân tích sâu về các lỗi bạn thường mắc."><p>Chưa có dữ liệu để phân tích.</p></ActivityContainer>;
    }

    const allErrors = history.flatMap(entry => entry.allErrors);
    // Fix: Explicitly type the accumulator to ensure `errorCounts` has the correct type.
    const errorCounts = allErrors.reduce((acc: Record<string, number>, error) => {
        const key = error.error_type === 'Grammar' && error.sub_type && error.sub_type !== 'N/A' ? error.sub_type : error.error_type;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});
    // Fix: With `errorCounts` typed correctly, `a` and `b` are numbers and don't need casting.
    const topErrors = Object.entries(errorCounts).sort(([, a], [, b]) => b - a).slice(0, 3);
    
    return (
        <ActivityContainer title="Hồ sơ lỗi cá nhân" description="Phân tích sâu về các lỗi bạn thường mắc để nhanh chóng cải thiện kỹ năng viết!">
            <div className="error-summary">
                <div>
                    <h3>{history.length}</h3>
                    <p>Bài viết đã phân tích</p>
                </div>
                <div>
                    <h3>{allErrors.length}</h3>
                    <p>Tổng số lỗi</p>
                </div>
                <div>
                    <h3>{(allErrors.length / history.length).toFixed(1)}</h3>
                    <p>Lỗi trung bình / bài</p>
                </div>
            </div>

            <div className="error-profile-grid-new">
                <div className="profile-card">
                    <h4><i className="fas fa-chart-pie"></i> Phân bổ các loại lỗi</h4>
                    <div className="chart-container-donut"><canvas ref={donutChartRef}></canvas></div>
                </div>
                <div className="profile-card">
                    <h4><i className="fas fa-magnifying-glass-chart"></i> Top 3 lỗi thường gặp nhất</h4>
                    <div id="top-errors-list">
                        {topErrors.length > 0 ? topErrors.map(([name, count]) => {
                            const exampleError = allErrors.find(e => (e.sub_type || e.error_type) === name);
                            return (
                                <div key={name} className="top-error-item">
                                    <div className="error-name"><strong>{name}</strong> ({count} lần)</div>
                                    {exampleError && <div className="error-example"><span>Ví dụ:</span> <span className="incorrect">{exampleError.incorrect_phrase}</span> <i className="fas fa-arrow-right"></i> <span className="correct">{exampleError.suggested_correction}</span></div>}
                                </div>
                            );
                        }) : <p>Chúc mừng! Bạn không có lỗi nào lặp lại thường xuyên.</p>}
                    </div>
                </div>
            </div>

            <div className="profile-card action-plan">
                 <h4><i className="fas fa-tasks"></i> Kế hoạch hành động</h4>
                 {topErrors.length > 0 ? (
                    <>
                        <p>Dựa trên phân tích, bạn nên tập trung cải thiện các điểm sau:</p>
                        <ul>
                            {topErrors.map(([name]) => {
                                const resource = learningResources[name as keyof typeof learningResources];
                                return (
                                    <li key={name}>
                                        <strong>{name}:</strong> {resource ? <>{resource.text} <a href={resource.link} target="_blank" rel="noopener noreferrer">(Xem tài liệu)</a></> : "Hãy xem lại các quy tắc liên quan."}
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                ) : <p>Hãy tiếp tục duy trì phong độ viết tốt của mình!</p>}
            </div>

             <div className="profile-card">
                 <h4><i className="fas fa-chart-line"></i> Tiến trình qua 10 bài viết gần nhất</h4>
                 <div className="chart-container-bar"><canvas ref={barChartRef}></canvas></div>
            </div>
        </ActivityContainer>
    );
};

export default ErrorProfileView;