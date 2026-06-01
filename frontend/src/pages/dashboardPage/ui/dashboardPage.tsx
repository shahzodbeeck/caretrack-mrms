import React, {useEffect, useState} from 'react';

import {Table} from "shared/ui/table";
import {headers, useHttp} from "shared/api/base";

import cls from "./dashboardPage.module.sass";
import classNames from "classnames";

const sevClass = (s: string) => cls[s] || "";

export const DashboardPage = () => {
    const {request} = useHttp();
    const [stats, setStats] = useState({doctors: 0, patients: 0, diseases: 0, staff: 0});
    const [recentDiseases, setRecentDiseases] = useState<any[]>([]);
    const [recentPatients, setRecentPatients] = useState<any[]>([]);

    useEffect(() => {
        request({url: "doctors/", headers: headers()})
            .then((res: any) => {
                const count = res?.count ?? res?.results?.length ?? (Array.isArray(res) ? res.length : 0);
                setStats(prev => ({...prev, doctors: count}));
            }).catch(() => {});

        request({url: "user/patient/list/", headers: headers()})
            .then((res: any) => {
                const results = res?.results || res || [];
                setStats(prev => ({...prev, patients: res?.count ?? results.length}));
                setRecentPatients(results.slice(0, 5));
            }).catch(() => {});

        request({url: "diseases/", headers: headers()})
            .then((res: any) => {
                const results = res?.results || res || [];
                setStats(prev => ({...prev, diseases: res?.count ?? results.length}));
                setRecentDiseases(results.slice(0, 5));
            }).catch(() => {});

        request({url: "user/staff/crud/get_list/", headers: headers()})
            .then((res: any) => {
                const count = res?.count ?? res?.results?.length ?? (Array.isArray(res) ? res.length : 0);
                setStats(prev => ({...prev, staff: count}));
            }).catch(() => {});
    }, []);

    const cards = [
        {icon: "fa-user-doctor", value: stats.doctors, label: "Doctors"},
        {icon: "fa-hospital-user", value: stats.patients, label: "Patients"},
        {icon: "fa-notes-medical", value: stats.diseases, label: "Diagnoses"},
        {icon: "fa-users", value: stats.staff, label: "Staff"},
    ];

    return (
        <div className={cls.dashboard}>
            <header className={cls.dashboard__head}>
                <h1 className={cls.dashboard__title}>Dashboard</h1>
                <p className={cls.dashboard__sub}>Overview of clinic records and recent activity.</p>
            </header>

            <div className={cls.dashboard__stats}>
                {cards.map(c => (
                    <div className={cls.card} key={c.label}>
                        <span className={cls.card__icon}><i className={`fa-solid ${c.icon}`}/></span>
                        <div className={cls.card__body}>
                            <span className={cls.card__value} data-numeric>{c.value}</span>
                            <span className={cls.card__label}>{c.label}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className={cls.dashboard__grid}>
                <section className={cls.panel}>
                    <div className={cls.panel__head}>
                        <h3 className={cls.panel__title}>Recent Diagnoses</h3>
                    </div>
                    {recentDiseases.length > 0 ? (
                        <Table>
                            <thead>
                            <tr><th>ICD</th><th>Name</th><th>Severity</th><th>Patient</th></tr>
                            </thead>
                            <tbody>
                            {recentDiseases.map((d: any) => (
                                <tr key={d.id}>
                                    <td className={cls.mono}>{d.icd_code}</td>
                                    <td>{d.name}</td>
                                    <td><span className={classNames(cls.badge, sevClass(d.severity))}>{d.severity}</span></td>
                                    <td>{d.patient_name || '-'}</td>
                                </tr>
                            ))}
                            </tbody>
                        </Table>
                    ) : <p className={cls.panel__empty}>No diagnoses yet.</p>}
                </section>

                <section className={cls.panel}>
                    <div className={cls.panel__head}>
                        <h3 className={cls.panel__title}>Recent Patients</h3>
                    </div>
                    {recentPatients.length > 0 ? (
                        <Table>
                            <thead>
                            <tr><th>Name</th><th>Age</th><th>Doctor</th></tr>
                            </thead>
                            <tbody>
                            {recentPatients.map((p: any) => (
                                <tr key={p.id}>
                                    <td>{p.name} {p.surname}</td>
                                    <td data-numeric>{p.age || '-'}</td>
                                    <td>{p.assigned_doctor_name || '-'}</td>
                                </tr>
                            ))}
                            </tbody>
                        </Table>
                    ) : <p className={cls.panel__empty}>No patients yet.</p>}
                </section>
            </div>
        </div>
    );
};
