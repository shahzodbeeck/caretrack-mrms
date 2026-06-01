import {FC, memo} from 'react';
import classNames from "classnames";

import cls from "./patientHeader.module.sass";


interface IPatientFilter {
    filter?: { name: string, status: string }[],
    setActiveType: React.Dispatch<React.SetStateAction<string>>,
    activeType: string
}


export const PatientHeader: FC<IPatientFilter> = memo(({filter, setActiveType, activeType}) => {

    const handleToggle = (status: string) => {
        setActiveType((prev: string) => (prev === status ? "" : status));
    };

    return (
        <div className={cls.header}>
            <div>
                <h1 className={cls.header__title}>Patients</h1>
                <p className={cls.header__sub}>Clinic patient records</p>
            </div>
            <div className={cls.header__filter}>
                {filter?.map((item, index) => (
                    <button
                        key={index}
                        type="button"
                        className={classNames(cls.header__chip, {[cls.header__chip_active]: activeType === item.status})}
                        onClick={() => handleToggle(item.status)}
                    >
                        {item.name}
                    </button>
                ))}
            </div>
        </div>
    );
})
