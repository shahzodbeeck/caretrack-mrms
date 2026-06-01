import React, {useEffect, useState} from 'react';
import {useParams} from "react-router";
import classNames from "classnames";

import {Table} from "shared/ui/table";
import {headers, useHttp} from "shared/api/base";

import cls from "./patientProfilePage.module.sass";

export const PatientProfilePage = () => {
    const {id} = useParams();
    const {request} = useHttp();
    const [patient, setPatient] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            request({url: `user/patient/profile/${id}/`, headers: headers()})
                .then((res: any) => {
                    setPatient(res);
                    setLoading(false);
                })
                .catch(() => setLoading(false));
        }
    }, [id]);

    if (loading) return <div>Loading...</div>;
    if (!patient) return <div>Patient not found</div>;

    const doctor = patient.assigned_doctor_info;
    const diseases = patient.diseases || [];

    return (
        <div className={cls.profilePage}>
            <div className={cls.profilePage__card}>
                <div className={cls.profilePage__header}>
                    {patient.photo
                        ? <img className={cls.profilePage__avatar} src={patient.photo} alt=""/>
                        : <div className={cls.profilePage__avatar}/>
                    }
                    <div>
                        <h2 className={cls.profilePage__name}>
                            {patient.name} {patient.surname}
                        </h2>
                        <span className={cls.profilePage__id}>ID: {patient.user_id}</span>
                    </div>
                </div>

                <div className={cls.profilePage__grid}>
                    <div className={cls.profilePage__field}>
                        <span className={cls.profilePage__label}>Phone</span>
                        <span className={cls.profilePage__value}>{patient.phone_number || '-'}</span>
                    </div>
                    <div className={cls.profilePage__field}>
                        <span className={cls.profilePage__label}>Birth Date</span>
                        <span className={cls.profilePage__value}>{patient.birth_date || '-'}</span>
                    </div>
                    <div className={cls.profilePage__field}>
                        <span className={cls.profilePage__label}>Age</span>
                        <span className={cls.profilePage__value}>{patient.age || '-'}</span>
                    </div>
                    <div className={cls.profilePage__field}>
                        <span className={cls.profilePage__label}>Sex</span>
                        <span className={cls.profilePage__value}>{patient.sex || '-'}</span>
                    </div>
                    <div className={cls.profilePage__field}>
                        <span className={cls.profilePage__label}>Address</span>
                        <span className={cls.profilePage__value}>{patient.address || '-'}</span>
                    </div>
                    <div className={cls.profilePage__field}>
                        <span className={cls.profilePage__label}>Blood Group</span>
                        <span className={cls.profilePage__value}>{patient.blood_group || '-'} {patient.blood_type || ''}</span>
                    </div>
                    <div className={cls.profilePage__field}>
                        <span className={cls.profilePage__label}>Weight</span>
                        <span className={cls.profilePage__value}>{patient.weight ? `${patient.weight} kg` : '-'}</span>
                    </div>
                    <div className={cls.profilePage__field}>
                        <span className={cls.profilePage__label}>Height</span>
                        <span className={cls.profilePage__value}>{patient.height ? `${patient.height} cm` : '-'}</span>
                    </div>
                </div>
            </div>

            <div className={cls.profilePage__card}>
                <h3 className={cls.profilePage__section}>Assigned Doctor</h3>
                {doctor ? (
                    <div className={cls.profilePage__doctorCard}>
                        <div>
                            <p className={cls.profilePage__doctorName}>
                                Dr. {doctor.first_name} {doctor.last_name}
                            </p>
                            <span className={cls.profilePage__doctorSpecialty}>
                                {doctor.specialty?.replace('_', ' ')}
                            </span>
                        </div>
                        <span>{doctor.phone}</span>
                    </div>
                ) : (
                    <p className={cls.profilePage__noData}>No doctor assigned</p>
                )}
            </div>

            <div className={cls.profilePage__card}>
                <h3 className={cls.profilePage__section}>Disease / Diagnosis Records</h3>
                {diseases.length > 0 ? (
                    <Table>
                        <thead>
                        <tr>
                            <th>#</th>
                            <th>ICD Code</th>
                            <th>Name</th>
                            <th>Severity</th>
                            <th>Diagnosed Date</th>
                        </tr>
                        </thead>
                        <tbody>
                        {diseases.map((d: any, i: number) => (
                            <tr key={d.id}>
                                <td>{i + 1}</td>
                                <td>{d.icd_code}</td>
                                <td>{d.name}</td>
                                <td>
                                    <span className={classNames(
                                        cls.profilePage__severity,
                                        cls[`profilePage__severity--${d.severity}`]
                                    )}>
                                        {d.severity}
                                    </span>
                                </td>
                                <td>{d.diagnosed_date}</td>
                            </tr>
                        ))}
                        </tbody>
                    </Table>
                ) : (
                    <p className={cls.profilePage__noData}>No disease/diagnosis records</p>
                )}
            </div>
        </div>
    );
};
