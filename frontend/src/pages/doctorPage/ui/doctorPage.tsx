import React, {useCallback, useEffect, useState} from 'react';
import {useSelector} from "react-redux";
import classNames from "classnames";

import {Table} from "shared/ui/table";
import {Button} from "shared/ui/button";
import {Modal} from "shared/ui/modal";
import {Input} from "shared/ui/input";
import {Select} from "shared/ui/select";
import {
    DynamicModuleLoader,
    ReducersList
} from "shared/lib/components/DynamicModuleLoader/DynamicModuleLoader";
import {useAppDispatch} from "shared/lib/hooks/useAppDispatch/useAppDispatch";
import {DeleteModal} from "features/deleteModal/ui/DeleteModal";
import {alertAction} from "entities/alert/model/slice/alertSlice";

import {
    Doctor,
    doctorListReducer,
    fetchDoctorList,
    getDoctorListData,
    getDoctorListLoading,
    doctorListActions,
} from "entities/doctorList";
import {headers, useHttp} from "shared/api/base";

import cls from "./doctorPage.module.sass";

const reducers: ReducersList = {
    doctorListSlice: doctorListReducer
};

const specialtyOptions = [
    {id: 'cardiology', name: 'Cardiology'},
    {id: 'neurology', name: 'Neurology'},
    {id: 'dermatology', name: 'Dermatology'},
    {id: 'orthopaedics', name: 'Orthopaedics'},
    {id: 'general_practice', name: 'General Practice'},
    {id: 'pediatrics', name: 'Pediatrics'},
    {id: 'surgery', name: 'Surgery'},
    {id: 'ophthalmology', name: 'Ophthalmology'},
    {id: 'ent', name: 'ENT'},
    {id: 'psychiatry', name: 'Psychiatry'},
];

export const DoctorPage = () => {
    const {request} = useHttp();
    const dispatch = useAppDispatch();
    const doctors = useSelector(getDoctorListData);
    const loading = useSelector(getDoctorListLoading);

    const [modalActive, setModalActive] = useState(false);
    const [deleteActive, setDeleteActive] = useState(false);
    const [activeItem, setActiveItem] = useState<Doctor | null>(null);
    const [editMode, setEditMode] = useState(false);
    const [search, setSearch] = useState("");

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [specialty, setSpecialty] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");

    useEffect(() => {
        dispatch(fetchDoctorList());
    }, [dispatch]);

    useEffect(() => {
        const timer = setTimeout(() => {
            dispatch(fetchDoctorList(search));
        }, 300);
        return () => clearTimeout(timer);
    }, [search, dispatch]);

    const resetForm = () => {
        setFirstName("");
        setLastName("");
        setSpecialty("");
        setPhone("");
        setEmail("");
        setEditMode(false);
        setActiveItem(null);
    };

    const openAddModal = () => {
        resetForm();
        setModalActive(true);
    };

    const openEditModal = (item: Doctor) => {
        setActiveItem(item);
        setEditMode(true);
        setFirstName(item.first_name);
        setLastName(item.last_name);
        setSpecialty(item.specialty);
        setPhone(item.phone);
        setEmail(item.email);
        setModalActive(true);
    };

    const onSubmit = () => {
        const data = {
            first_name: firstName,
            last_name: lastName,
            specialty,
            phone,
            email,
        };

        const url = editMode && activeItem
            ? `doctors/${activeItem.id}/`
            : "doctors/";
        const method = editMode ? "PATCH" : "POST";

        request({url, method, body: JSON.stringify(data), headers: headers()})
            .then(() => {
                setModalActive(false);
                resetForm();
                dispatch(fetchDoctorList());
                dispatch(alertAction.onAddAlertOptions({
                    type: "success",
                    status: true,
                    msg: editMode ? "Doctor updated" : "Doctor added"
                }));
            })
            .catch(() => {
                dispatch(alertAction.onAddAlertOptions({
                    type: "error",
                    status: true,
                    msg: "Error occurred"
                }));
            });
    };

    const onDelete = () => {
        if (!activeItem) return;
        request({url: `doctors/${activeItem.id}/`, method: "DELETE", headers: headers(), isJson: false})
            .then(() => {
                dispatch(doctorListActions.removeDoctor(activeItem.id));
                setDeleteActive(false);
                setActiveItem(null);
                dispatch(alertAction.onAddAlertOptions({
                    type: "success",
                    status: true,
                    msg: "Doctor deleted"
                }));
            });
    };

    const renderList = useCallback(() => {
        return doctors?.map((item, index) => (
            <tr key={item.id}>
                <td>{index + 1}</td>
                <td>Dr. {item.first_name} {item.last_name}</td>
                <td>
                    <span className={cls.doctorPage__specialty}>
                        {item.specialty?.replace('_', ' ')}
                    </span>
                </td>
                <td>{item.department?.name || '-'}</td>
                <td>{item.phone}</td>
                <td>{item.email || '-'}</td>
                <td>{item.patient_count || 0}</td>
                <td>
                    <i
                        className={classNames("fa-solid fa-pen", cls.doctorPage__edit)}
                        onClick={() => openEditModal(item)}
                    />
                    <i
                        className={classNames("fa-solid fa-times", cls.doctorPage__delete)}
                        onClick={() => {
                            setActiveItem(item);
                            setDeleteActive(true);
                        }}
                    />
                </td>
            </tr>
        ));
    }, [doctors]);

    return (
        <DynamicModuleLoader reducers={reducers}>
            <div className={cls.doctorPage}>
                <div className={cls.doctorPage__header}>
                    <div>
                        <h2 className={cls.doctorPage__title}>Doctors</h2>
                        <p className={cls.doctorPage__sub}>{doctors?.length || 0} active doctors</p>
                    </div>
                    <div className={cls.doctorPage__actions}>
                        <div className={cls.doctorPage__searchWrap}>
                            <i className="fa-solid fa-magnifying-glass"/>
                            <input
                                className={cls.doctorPage__search}
                                placeholder="Search doctors..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <Button onClick={openAddModal}><i className="fa-solid fa-plus"/> Add doctor</Button>
                    </div>
                </div>
                <div className={cls.doctorPage__card}>
                    <Table>
                        <thead>
                        <tr>
                            <th>#</th>
                            <th>Name</th>
                            <th>Specialty</th>
                            <th>Department</th>
                            <th>Phone</th>
                            <th>Email</th>
                            <th>Patients</th>
                            <th>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {renderList()}
                        </tbody>
                    </Table>
                </div>

                <Modal active={modalActive} setActive={setModalActive} title={editMode ? "Edit Doctor" : "Add Doctor"}>
                    <div className={cls.formGrid}>
                        <Input
                            name="first_name"
                            title="First Name"
                            value={firstName}
                            onChange={setFirstName}
                            required
                        />
                        <Input
                            name="last_name"
                            title="Last Name"
                            value={lastName}
                            onChange={setLastName}
                            required
                        />
                        <Select
                            title="Specialty"
                            selectOption={specialty}
                            setSelectOption={setSpecialty}
                            optionsData={specialtyOptions}
                            required
                        />
                        <Input
                            name="phone"
                            title="Phone"
                            value={phone}
                            onChange={setPhone}
                            required
                        />
                        <Input
                            name="email"
                            title="Email"
                            type="email"
                            value={email}
                            onChange={setEmail}
                        />
                    </div>
                    <Button onClick={onSubmit}>
                        {editMode ? "Update" : "Save"}
                    </Button>
                </Modal>

                <DeleteModal active={deleteActive} setActive={() => setDeleteActive(false)} onConfirm={onDelete}/>
            </div>
        </DynamicModuleLoader>
    );
};
