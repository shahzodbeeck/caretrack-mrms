import React, {useCallback, useState} from 'react';
import cls from './jobListPage.module.sass'
import {Button} from "shared/ui/button";
import plusImage from 'shared/assets/icon/plus.png'
import {JobList, jobsListReducer} from "entities/jobList";
import {AddJobModal,ChangeJobModal} from "features/job";
import {JobSchema} from "shared/types/oftenUsedTypes";
import {DeleteModal, DeleteModalReturnData} from "../../../features/deleteModal/ui/DeleteModal";
import {useAppDispatch} from "shared/lib/hooks/useAppDispatch/useAppDispatch";
import {deleteJobThunk} from "features/job/model/thunk/deleteJobThunk";
import {
    DynamicModuleLoader,
    ReducersList
} from "../../../shared/lib/components/DynamicModuleLoader/DynamicModuleLoader";
import {getJobsThunk} from "../../../entities/jobList/model/thunk/jobListThunk";
import {alertAction} from "entities/alert/model/slice/alertSlice";


const reducers: ReducersList = {
    jobList: jobsListReducer
}

export const JobListPage = () => {


    const [isActiveAdd, setIsActiveAdd] = useState(false);
    const [isActiveChange, setIsActiveChange] = useState(false);
    const [isActiveDelete, setIsActiveDelete] = useState(false);

    const [changingData, setChangingData] = useState<JobSchema| null>(null);



    const dispatch = useAppDispatch()
    // const authData = useSelector(getUserAuthData);

    const onCloseModal = useCallback(() => {
        setIsActiveAdd(false);
    }, []);

    const onShowModal = useCallback(() => {
        setIsActiveAdd(true);
    }, []);


    const onShowChangeModal = () => {
        setIsActiveChange(true)
    }

    const onCloseChangeModal = useCallback(() => {
        setIsActiveChange(false);
    }, []);


    const onCloseDeleteModal = useCallback(() => {
        setIsActiveDelete(false);
    }, []);




     const onShowDeleteModal = () => {
         setIsActiveDelete(true)
    }


    const onSetChangingData = (item: JobSchema) => {
         setChangingData(item)
    }





    const onConfirmDelete = (data: DeleteModalReturnData) => {

        if (changingData?.id)

        dispatch(deleteJobThunk({...data,id: changingData.id}))
        dispatch(alertAction.onAddAlertOptions({
            type: "success",
            status: true,
            msg: "Успешно удалено"
        }))
        onCloseDeleteModal()

    }


    return (
        <DynamicModuleLoader reducers={reducers}>
            <div className={cls.tableBox}>
                <div className={cls.tableBox__header}>
                    <div>
                        <h1 className={cls.tableBox__title}>Roles</h1>
                        <p className={cls.tableBox__sub}>User roles and permissions</p>
                    </div>
                    <div className={cls.tableBox__header__buttonPanel}>
                        <Button onClick={onShowModal}><i className="fa-solid fa-plus"/> Add role</Button>
                    </div>
                </div>
                <div className={cls.tableBox__table}>
                    <JobList
                        setChangeActive={onShowChangeModal}
                        setChangingData={onSetChangingData}
                        setDeleteActive={onShowDeleteModal}
                    />
                </div>


                <AddJobModal  active={isActiveAdd} setActive={onCloseModal}/>
                {changingData &&  <ChangeJobModal changedData={changingData} active={isActiveChange} setActive={onCloseChangeModal}/>}


                <DeleteModal onConfirm={onConfirmDelete} active={isActiveDelete} setActive={onCloseDeleteModal}/>

            </div>
        </DynamicModuleLoader>
    );
};
