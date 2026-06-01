import {useEffect, useState} from 'react';

import {Pagination} from "features/pagination";
import {
    fetchPatientList,
    getPatientData, IPatient,
    patientActions,
    PatientHeader,
    PatientList,
    patientReducer
} from "entities/patient";
import {
    DynamicModuleLoader,
    ReducersList
} from "shared/lib/components/DynamicModuleLoader/DynamicModuleLoader";

import cls from "./patientPage.module.sass";
import {useAppDispatch} from "shared/lib/hooks/useAppDispatch/useAppDispatch";
import {useSelector} from "react-redux";
import {DeleteModal} from "features/deleteModal/ui/DeleteModal";
import {headers, useHttp} from "shared/api/base";
import {alertAction} from "entities/alert/model/slice/alertSlice";
import {getUserRole} from "entities/user";
import {ROLES} from "shared/const/roles";
import {Modal} from "shared/ui/modal";
import {Input} from "shared/ui/input";
import {Select} from "shared/ui/select";
import {Button} from "shared/ui/button";


const reducers: ReducersList = {
    patientSlice: patientReducer
};

const filter = [
    {name: "Paid", status: "true"},
    {name: "Unpaid", status: "false"}
]

const sexOptions = [{id: "Erkak", name: "Male"}, {id: "Ayol", name: "Female"}];
const bloodOptions = [{id: "I", name: "I"}, {id: "II", name: "II"}, {id: "III", name: "III"}, {id: "IV", name: "IV"}];

export const PatientPage = () => {

    const dispatch = useAppDispatch()
    const {request} = useHttp()

    const patientData = useSelector(getPatientData)
    const userRole = useSelector(getUserRole)
    const canAdd = [ROLES.admin, ROLES.mainAdmin, ROLES.reception].includes(userRole as any)

    const [activeType, setActiveType] = useState<string>("")
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [activeDelete, setActiveDelete] = useState<boolean>(false)
    const [activeDeleteItem, setActiveDeleteItem] = useState<IPatient>({} as IPatient)

    // --- add-patient modal ---
    const [addActive, setAddActive] = useState(false)
    const [doctors, setDoctors] = useState<any[]>([])
    const [name, setName] = useState("")
    const [surname, setSurname] = useState("")
    const [phone, setPhone] = useState("")
    const [birthDate, setBirthDate] = useState("")
    const [sex, setSex] = useState("")
    const [bloodGroup, setBloodGroup] = useState("")
    const [assignedDoctor, setAssignedDoctor] = useState("")

    useEffect(() => {
        dispatch(fetchPatientList({filter: activeType}))
    }, [activeType, dispatch])

    useEffect(() => {
        if (canAdd) {
            request({url: "doctors/", headers: headers()})
                .then((res: any) => setDoctors(res?.results || res || []))
                .catch(() => {})
        }
    }, [canAdd])

    const resetForm = () => {
        setName(""); setSurname(""); setPhone(""); setBirthDate("");
        setSex(""); setBloodGroup(""); setAssignedDoctor("");
    }

    const onCreate = () => {
        const data = {
            name, surname,
            phone_number: phone,
            birth_date: birthDate || undefined,
            sex,
            blood_group: bloodGroup,
            assigned_doctor: assignedDoctor ? Number(assignedDoctor) : undefined,
        }
        request({url: "user/patient/", method: "POST", body: JSON.stringify(data), headers: headers()})
            .then(() => {
                setAddActive(false)
                resetForm()
                dispatch(fetchPatientList({filter: activeType}))
                dispatch(alertAction.onAddAlertOptions({type: "success", status: true, msg: "Patient registered"}))
            })
            .catch(() => {
                dispatch(alertAction.onAddAlertOptions({type: "error", status: true, msg: "Error registering patient"}))
            })
    }

    const onDelete = () => {
        request({url: `user/patient/delete/${activeDeleteItem.id}/`, method: "DELETE", headers: headers()})
            .then(res => {
                dispatch(alertAction.onAddAlertOptions({type: "success", status: true, msg: res.message}))
                setActiveDeleteItem({} as IPatient)
                setActiveDelete(false)
                dispatch(patientActions.onDeletePatient(activeDeleteItem.id))
            })
            .catch(() => {
                setActiveDeleteItem({} as IPatient)
                setActiveDelete(false)
                dispatch(alertAction.onAddAlertOptions({type: "error", status: true, msg: "Error"}))
            })
    }

    const doctorOptions = doctors.map(d => ({id: d.id, name: `Dr. ${d.first_name} ${d.last_name}`}))

    return (
        <DynamicModuleLoader reducers={reducers}>
            <div className={cls.patient}>
                <PatientHeader
                    filter={filter}
                    setActiveType={setActiveType}
                    activeType={activeType}
                    canAdd={canAdd}
                    onAdd={() => setAddActive(true)}
                />
                <div className={cls.patient__container}>
                    <PatientList data={patientData} setActiveDeleteItem={setActiveDeleteItem}
                                 setActiveDelete={setActiveDelete}/>
                </div>

                <Modal active={addActive} setActive={setAddActive} title={"Register patient"}>
                    <div className={cls.formGrid}>
                        <Input name="surname" title="Surname" value={surname} onChange={setSurname} required/>
                        <Input name="name" title="Name" value={name} onChange={setName} required/>
                        <Input name="phone" title="Phone" value={phone} onChange={setPhone}/>
                        <Input name="birth_date" title="Birth date" type="date" value={birthDate} onChange={setBirthDate}/>
                        <Select title="Sex" selectOption={sex} setSelectOption={setSex} optionsData={sexOptions}/>
                        <Select title="Blood group" selectOption={bloodGroup} setSelectOption={setBloodGroup} optionsData={bloodOptions}/>
                        <Select title="Assigned doctor" selectOption={assignedDoctor} setSelectOption={setAssignedDoctor} optionsData={doctorOptions}/>
                    </div>
                    <Button onClick={onCreate}>Register patient</Button>
                </Modal>

                <DeleteModal active={activeDelete} setActive={() => setActiveDelete(false)} onConfirm={onDelete}/>
            </div>
            <Pagination totalCount={6} onPageChange={setCurrentPage} currentPage={currentPage} pageSize={10}/>
        </DynamicModuleLoader>
    );
}
