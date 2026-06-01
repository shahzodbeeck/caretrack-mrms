import {FC, useCallback} from 'react';

import {Table} from "shared/ui/table";

import cls from "./patientList.module.sass";
import {IPatient} from "../../model/patientSchema";
import {useNavigate} from "react-router";



interface IPatientListProps {
    data?: IPatient[],
    setActiveDeleteItem: (item: IPatient) => void,
    setActiveDelete: (arg: boolean) => void

}

export const PatientList: FC<IPatientListProps> = ({data , setActiveDeleteItem , setActiveDelete}) => {



    const navigate = useNavigate()

    const render = useCallback(() => {
        return data?.map((item, index) => {
            return (
                <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td onClick={() => navigate(`profile/${item.id}`)} style={{cursor: 'pointer'}}>
                        <div className={cls.item}>
                            <span className={cls.item__avatar}>
                                {`${item.surname?.[0] ?? ''}${item.name?.[0] ?? ''}`.toUpperCase() || '?'}
                            </span>
                            <div className={cls.item__info}>
                                <h3>{item.surname} {item.name}</h3>
                                <p>ID #{item.id}</p>
                            </div>
                        </div>
                    </td>
                    <td>{item.age}</td>
                    <td>{item.phone_number}</td>
                    <td>{item.assigned_doctor_name || '-'}</td>
                    <td>
                        <div className={cls.check}>
                            {item.status ? <i className="fa-solid fa-check"/> : <i className={`fa-solid fa-xmark ${cls.red}`}/>}
                        </div>
                    </td>
                    {!item.deleted && <td>
                        <div onClick={() => {
                            setActiveDeleteItem(item)
                            setActiveDelete(true)
                        }} style={{background: "#FAECEC"}} className={cls.check}>
                            <i style={{color: "#FF0000"}} className="fas fa-times"/>
                        </div>
                    </td>}
                </tr>
            )
        })
    }, [data])

    return (
        <Table>
            <thead>
            <tr>
                <th>#</th>
                <th>Patient</th>
                <th>Age</th>
                <th>Phone</th>
                <th>Assigned Doctor</th>
                <th>Paid</th>
                <th>Delete</th>
            </tr>
            </thead>
            <tbody>
            {render()}

            </tbody>
        </Table>
    );
}
